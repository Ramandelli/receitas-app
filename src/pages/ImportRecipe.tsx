import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Link, Loader2, AlertCircle, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const categories = ['Carnes', 'Massas', 'Saladas', 'Sobremesas', 'Bebidas', 'Lanches', 'Sopas', 'Acompanhamentos', 'Outros'];

const ImportRecipe = () => {
  const navigate = useNavigate();
  const { addRecipe } = useRecipes();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imported, setImported] = useState(false);

  // Editable fields after import attempt
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Outros');
  const [preparation, setPreparation] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [image, setImage] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [servings, setServings] = useState('');

  const extractFromUrl = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');

    try {
      // Use a CORS proxy to fetch the page
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
      const res = await fetch(proxyUrl);
      const html = await res.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Try JSON-LD schema.org/Recipe
      let extracted = false;
      const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
      for (const script of scripts) {
        try {
          const json = JSON.parse(script.textContent || '');
          const recipeData = findRecipeInJsonLd(json);
          if (recipeData) {
            if (recipeData.name) setName(recipeData.name);
            if (recipeData.image) setImage(typeof recipeData.image === 'string' ? recipeData.image : recipeData.image?.url || (Array.isArray(recipeData.image) ? recipeData.image[0] : ''));
            if (recipeData.recipeInstructions) {
              const instructions = parseInstructions(recipeData.recipeInstructions);
              setPreparation(instructions);
            }
            if (recipeData.recipeIngredient) {
              setIngredientsText(recipeData.recipeIngredient.join('\n'));
            }
            if (recipeData.prepTime || recipeData.totalTime || recipeData.cookTime) {
              setPrepTime(parseDuration(recipeData.totalTime || recipeData.prepTime || recipeData.cookTime));
            }
            if (recipeData.recipeYield) {
              setServings(Array.isArray(recipeData.recipeYield) ? recipeData.recipeYield[0] : recipeData.recipeYield);
            }
            if (recipeData.recipeCategory) {
              setCategory(mapImportedCategory(recipeData.recipeCategory));
            }
            extracted = true;
            break;
          }
        } catch {
          // continue
        }
      }

      // Fallback: OG tags + meta
      if (!extracted) {
        const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
        const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
        const title = doc.querySelector('title')?.textContent;

        if (ogTitle || title) {
          setName(ogTitle || title || '');
          extracted = true;
        }
        if (ogImage) setImage(ogImage);
      }

      if (!extracted) {
        setError('Não foi possível extrair dados automaticamente. Preencha os campos manualmente.');
      }

      setImported(true);
    } catch (err) {
      console.error('Import error:', err);
      setError('Erro ao acessar o link. Verifique a URL e tente novamente.');
      setImported(true);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const findRecipeInJsonLd = (json: any): any => {
    if (!json) return null;
    if (json['@type'] === 'Recipe') return json;
    if (Array.isArray(json)) {
      for (const item of json) {
        const found = findRecipeInJsonLd(item);
        if (found) return found;
      }
    }
    if (json['@graph'] && Array.isArray(json['@graph'])) {
      return findRecipeInJsonLd(json['@graph']);
    }
    return null;
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parseInstructions = (instructions: any): string => {
    if (typeof instructions === 'string') return instructions;
    if (Array.isArray(instructions)) {
      return instructions
        .map((item, i) => {
          if (typeof item === 'string') return `${i + 1}. ${item}`;
          if (item.text) return `${i + 1}. ${item.text}`;
          if (item.itemListElement) return parseInstructions(item.itemListElement);
          return '';
        })
        .filter(Boolean)
        .join('\n\n');
    }
    return '';
  };

  const parseDuration = (iso: string): string => {
    if (!iso) return '';
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (!match) return iso;
    const hours = match[1] ? parseInt(match[1]) : 0;
    const minutes = match[2] ? parseInt(match[2]) : 0;
    if (hours && minutes) return `${hours}h ${minutes}min`;
    if (hours) return `${hours}h`;
    return `${minutes} min`;
  };

  const mapImportedCategory = (cat: string): string => {
    const lower = cat.toLowerCase();
    if (lower.includes('carne') || lower.includes('meat') || lower.includes('chicken') || lower.includes('beef')) return 'Carnes';
    if (lower.includes('massa') || lower.includes('pasta')) return 'Massas';
    if (lower.includes('salada') || lower.includes('salad')) return 'Saladas';
    if (lower.includes('sobremesa') || lower.includes('dessert') || lower.includes('doce')) return 'Sobremesas';
    if (lower.includes('bebida') || lower.includes('drink')) return 'Bebidas';
    if (lower.includes('lanche') || lower.includes('snack')) return 'Lanches';
    if (lower.includes('sopa') || lower.includes('soup')) return 'Sopas';
    return 'Outros';
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({ title: 'Erro', description: 'O nome da receita é obrigatório.', variant: 'destructive' });
      return;
    }

    const ingredients = ingredientsText
      .split('\n')
      .filter(line => line.trim())
      .map((line, i) => ({
        id: `import-${Date.now()}-${i}`,
        name: line.trim(),
        quantity: '',
        unit: 'un',
      }));

    addRecipe({
      name,
      category,
      prepTime,
      servings,
      image: image || undefined,
      ingredients,
      preparation,
      source: 'local',
      favorite: false,
    });

    toast({ title: 'Receita importada!', description: `"${name}" foi salva com sucesso.` });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <Button variant="ghost" onClick={() => navigate('/')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <h1 className="text-2xl font-bold text-foreground mb-6">Importar Receita por Link</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Link className="w-5 h-5" />
              URL da Receita
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="https://exemplo.com/receita-de-bolo"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && extractFromUrl()}
              />
              <Button onClick={extractFromUrl} disabled={loading || !url.trim()}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Extrair'}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        {imported && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Revise e ajuste os dados extraídos antes de salvar:
            </p>

            {image && (
              <div className="rounded-lg overflow-hidden">
                <img src={image} alt="Preview" className="w-full h-48 object-cover" />
              </div>
            )}

            <div className="space-y-2">
              <Label>Nome da Receita</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da receita" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tempo de Preparo</Label>
                <Input value={prepTime} onChange={(e) => setPrepTime(e.target.value)} placeholder="Ex: 30 min" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Porções</Label>
              <Input value={servings} onChange={(e) => setServings(e.target.value)} placeholder="Ex: 4 pessoas" />
            </div>

            <div className="space-y-2">
              <Label>URL da Imagem</Label>
              <Input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </div>

            <div className="space-y-2">
              <Label>Ingredientes (um por linha)</Label>
              <Textarea
                value={ingredientsText}
                onChange={(e) => setIngredientsText(e.target.value)}
                placeholder="2 xícaras de farinha&#10;3 ovos&#10;1 xícara de açúcar"
                rows={8}
              />
            </div>

            <div className="space-y-2">
              <Label>Modo de Preparo</Label>
              <Textarea
                value={preparation}
                onChange={(e) => setPreparation(e.target.value)}
                placeholder="Descreva o modo de preparo..."
                rows={8}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">
                <Check className="w-4 h-4 mr-2" />
                Salvar Receita
              </Button>
              <Button variant="outline" onClick={() => navigate('/')}>
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportRecipe;

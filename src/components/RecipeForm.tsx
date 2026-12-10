import { useState, useMemo, useRef } from 'react';
import { Recipe, Ingredient } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, ImagePlus, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { commonIngredients } from '@/data/commonIngredients';

interface RecipeFormProps {
  recipe?: Recipe;
  onSubmit: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const units = ['un', 'ml', 'l', 'g', 'kg', 'colher(es)', 'xícara(s)', 'pitada(s)'];
const categories = ['Carnes', 'Massas', 'Saladas', 'Sobremesas', 'Bebidas', 'Lanches', 'Sopas', 'Acompanhamentos', 'Outros'];

export const RecipeForm = ({ recipe, onSubmit, onCancel }: RecipeFormProps) => {
  const [name, setName] = useState(recipe?.name || '');
  const [category, setCategory] = useState(recipe?.category || '');
  const [prepTime, setPrepTime] = useState(recipe?.prepTime || '');
  const [servings, setServings] = useState(recipe?.servings || '');
  const [preparation, setPreparation] = useState(recipe?.preparation || '');
  const [image, setImage] = useState(recipe?.image || '');
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    recipe?.ingredients || [{ id: Date.now().toString(), name: '', quantity: '', unit: 'un' }]
  );
  const [activeIngredientId, setActiveIngredientId] = useState<string | null>(null);
  const [ingredientSearchQuery, setIngredientSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Imagem muito grande. Máximo 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const addIngredient = () => {
    setIngredients([
      ...ingredients,
      { id: Date.now().toString(), name: '', quantity: '', unit: 'un' }
    ]);
  };

  const removeIngredient = (id: string) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter(ing => ing.id !== id));
    }
  };

  const updateIngredient = (id: string, field: keyof Ingredient, value: string) => {
    setIngredients(ingredients.map(ing =>
      ing.id === id ? { ...ing, [field]: value } : ing
    ));
    if (field === 'name') {
      setIngredientSearchQuery(value);
      setActiveIngredientId(id);
    }
  };

  const filteredIngredients = useMemo(() => {
    if (!ingredientSearchQuery.trim()) return [];
    const query = ingredientSearchQuery.toLowerCase();
    return commonIngredients.filter(ing =>
      ing.toLowerCase().includes(query)
    ).slice(0, 5);
  }, [ingredientSearchQuery]);

  const selectIngredient = (id: string, ingredient: string) => {
    updateIngredient(id, 'name', ingredient);
    setActiveIngredientId(null);
    setIngredientSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validIngredients = ingredients.filter(ing => ing.name.trim());
    if (name.trim() && category.trim() && validIngredients.length > 0 && preparation.trim()) {
      onSubmit({
        name,
        category,
        prepTime,
        servings,
        image: image || undefined,
        ingredients: validIngredients,
        preparation,
        source: recipe?.source || 'local',
        favorite: recipe?.favorite || false,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image section */}
      <div className="space-y-2">
        <Label>Imagem da Receita</Label>
        {image ? (
          <div className="relative rounded-lg overflow-hidden">
            <img src={image} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8"
              onClick={() => setImage('')}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Button
                type="button"
                variant={imageMode === 'upload' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setImageMode('upload')}
              >
                <ImagePlus className="w-4 h-4 mr-1" />
                Upload
              </Button>
              <Button
                type="button"
                variant={imageMode === 'url' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setImageMode('url')}
              >
                URL
              </Button>
            </div>
            {imageMode === 'upload' ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <ImagePlus className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Clique para selecionar uma imagem</p>
                  <p className="text-xs text-muted-foreground mt-1">Máximo 2MB</p>
                </div>
              </>
            ) : (
              <Input
                placeholder="https://exemplo.com/imagem.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Nome da Receita</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Frango ao molho mostarda"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Select value={category} onValueChange={setCategory} required>
            <SelectTrigger id="category">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="prepTime">Tempo de Preparo</Label>
          <Input
            id="prepTime"
            value={prepTime}
            onChange={(e) => setPrepTime(e.target.value)}
            placeholder="Ex: 30 min"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="servings">Porções</Label>
        <Input
          id="servings"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          placeholder="Ex: 4 pessoas"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Ingredientes</Label>
          <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
            <Plus className="w-4 h-4 mr-1" />
            Adicionar
          </Button>
        </div>

        {ingredients.map((ingredient) => (
          <Card key={ingredient.id}>
            <CardContent className="pt-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <Label className="text-xs text-muted-foreground mb-1 block sm:hidden">Ingrediente</Label>
                  <Input
                    value={ingredient.name}
                    onChange={(e) => updateIngredient(ingredient.id, 'name', e.target.value)}
                    onFocus={() => {
                      setActiveIngredientId(ingredient.id);
                      setIngredientSearchQuery(ingredient.name);
                    }}
                    onBlur={() => setTimeout(() => setActiveIngredientId(null), 200)}
                    placeholder="Nome do ingrediente"
                    className="h-11"
                    required
                  />
                  {activeIngredientId === ingredient.id && filteredIngredients.length > 0 && (
                    <Card className="absolute z-50 w-full mt-1 max-h-48 overflow-auto">
                      <CardContent className="p-0">
                        {filteredIngredients.map((suggestion, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className="w-full text-left px-4 py-2 hover:bg-accent transition-colors"
                            onClick={() => selectIngredient(ingredient.id, suggestion)}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </div>
                <div className="flex gap-2 sm:contents">
                  <div className="flex-1 sm:w-24">
                    <Label className="text-xs text-muted-foreground mb-1 block sm:hidden">Quantidade</Label>
                    <Input
                      value={ingredient.quantity}
                      onChange={(e) => updateIngredient(ingredient.id, 'quantity', e.target.value)}
                      placeholder="Qtd"
                      className="h-11"
                      required
                    />
                  </div>
                  <div className="flex-1 sm:w-32">
                    <Label className="text-xs text-muted-foreground mb-1 block sm:hidden">Unidade</Label>
                    <Select
                      value={ingredient.unit}
                      onValueChange={(value) => updateIngredient(ingredient.id, 'unit', value)}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map(unit => (
                          <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {ingredients.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeIngredient(ingredient.id)}
                      className="self-end sm:self-auto"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="preparation">Modo de Preparo</Label>
        <Textarea
          id="preparation"
          value={preparation}
          onChange={(e) => setPreparation(e.target.value)}
          placeholder="Descreva o passo a passo do preparo..."
          rows={8}
          required
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          {recipe ? 'Atualizar' : 'Salvar'} Receita
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
};

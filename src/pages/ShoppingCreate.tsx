import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { useShoppingList } from '@/hooks/useShoppingList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ChefHat, Save, Plus, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ShoppingCreate = () => {
  const navigate = useNavigate();
  const { recipes } = useRecipes();
  const { createList } = useShoppingList();

  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [newIngredient, setNewIngredient] = useState('');

  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId);

  const handleSelectRecipe = (recipeId: string) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;
    setSelectedRecipeId(recipeId);
    // Extract just ingredient names (no quantities)
    const names = recipe.ingredients.map(ing => ing.name);
    // Deduplicate
    setIngredients([...new Set(names)]);
    setDescription(`Compras - ${recipe.name}`);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddIngredient = () => {
    if (!newIngredient.trim()) return;
    setIngredients(prev => [...prev, newIngredient.trim()]);
    setNewIngredient('');
  };

  const handleSave = () => {
    if (!description.trim()) {
      toast({ title: 'Erro', description: 'Adicione uma descrição para a lista.', variant: 'destructive' });
      return;
    }
    if (ingredients.length === 0) {
      toast({ title: 'Erro', description: 'A lista precisa ter pelo menos 1 item.', variant: 'destructive' });
      return;
    }
    createList({
      description: description.trim(),
      recipeId: selectedRecipeId || undefined,
      recipeName: selectedRecipe?.name,
      ingredientNames: ingredients,
    });
    toast({ title: 'Lista criada!', description: 'Agora vá ao modo comprar para usar no mercado.' });
    navigate('/shopping');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/shopping')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Gerar Lista</h1>
        </div>

        {/* Step 1: Select recipe */}
        {!selectedRecipeId ? (
          <div>
            <p className="text-muted-foreground mb-4">Selecione uma receita para gerar a lista de ingredientes:</p>
            {recipes.length === 0 ? (
              <div className="text-center py-12">
                <ChefHat className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhuma receita cadastrada</p>
                <Button className="mt-3" onClick={() => navigate('/add')}>Criar Receita</Button>
              </div>
            ) : (
              <div className="space-y-2">
                {recipes.map(recipe => (
                  <Card key={recipe.id} className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => handleSelectRecipe(recipe.id)}>
                    <CardContent className="py-3 px-4 flex items-center gap-3">
                      {recipe.image ? (
                        <img src={recipe.image} alt={recipe.name} className="w-12 h-12 rounded-md object-cover shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-md bg-muted flex items-center justify-center shrink-0">
                          <ChefHat className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{recipe.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {recipe.category} • {recipe.ingredients.length} ingredientes
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Selected recipe info */}
            <Card>
              <CardContent className="py-3 px-4 flex items-center gap-3">
                <ChefHat className="w-5 h-5 text-primary" />
                <span className="font-medium text-foreground flex-1">{selectedRecipe?.name}</span>
                <Button variant="ghost" size="sm" onClick={() => { setSelectedRecipeId(null); setIngredients([]); }}>
                  Trocar
                </Button>
              </CardContent>
            </Card>

            {/* Description */}
            <div>
              <Label className="mb-2 block">Descrição da lista</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Compras do jantar de sábado"
              />
            </div>

            {/* Ingredient list */}
            <div>
              <Label className="mb-2 block">Itens ({ingredients.length})</Label>
              <div className="space-y-2 mb-3">
                {ingredients.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-2">
                    <Checkbox checked={true} disabled />
                    <span className="flex-1 text-sm text-foreground">{name}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7"
                      onClick={() => handleRemoveIngredient(idx)}>
                      <X className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Add extra item */}
              <div className="flex gap-2">
                <Input
                  placeholder="Adicionar item extra..."
                  value={newIngredient}
                  onChange={(e) => setNewIngredient(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddIngredient()}
                />
                <Button variant="outline" onClick={handleAddIngredient} disabled={!newIngredient.trim()}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Save */}
            <Button className="w-full" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Salvar Lista
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingCreate;

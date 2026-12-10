import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { useRecipeHistory } from '@/hooks/useRecipeHistory';
import { useShoppingList } from '@/hooks/useShoppingList';
import { Recipe } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Trash2, Clock, Users, Star, Copy, Share2, ChefHat, ShoppingCart, History, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipes, deleteRecipe, toggleFavorite, duplicateRecipe } = useRecipes();
  const { markAsPrepared, getCountForRecipe } = useRecipeHistory();
  const { createList } = useShoppingList();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Scaling
  const [scaledServings, setScaledServings] = useState<number | null>(null);

  useEffect(() => {
    const found = recipes.find(r => r.id === id);
    if (found) {
      setRecipe(found);
      setIsLoading(false);
    } else if (recipes.length > 0) {
      setIsLoading(false);
      navigate('/');
    } else {
      setIsLoading(true);
    }
  }, [id, recipes, navigate]);

  // Parse original servings number
  const originalServings = useMemo(() => {
    if (!recipe?.servings) return null;
    const match = recipe.servings.match(/(\d+)/);
    return match ? parseInt(match[1]) : null;
  }, [recipe?.servings]);

  // Scaled ingredients
  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    if (!scaledServings || !originalServings || scaledServings === originalServings) {
      return recipe.ingredients;
    }
    const ratio = scaledServings / originalServings;
    return recipe.ingredients.map(ing => {
      const numMatch = ing.quantity.match(/^([\d.,/]+)/);
      if (!numMatch) return ing; // "a gosto" etc.
      let numValue: number;
      if (numMatch[1].includes('/')) {
        const parts = numMatch[1].split('/');
        numValue = parseFloat(parts[0]) / parseFloat(parts[1]);
      } else {
        numValue = parseFloat(numMatch[1].replace(',', '.'));
      }
      if (isNaN(numValue)) return ing;
      const newValue = numValue * ratio;
      const formatted = newValue % 1 === 0 ? newValue.toString() : newValue.toFixed(1).replace('.0', '');
      const rest = ing.quantity.slice(numMatch[0].length);
      return { ...ing, quantity: `${formatted}${rest}` };
    });
  }, [recipe, scaledServings, originalServings]);

  const prepCount = recipe ? getCountForRecipe(recipe.id) : 0;

  const handleDelete = () => {
    if (recipe) {
      deleteRecipe(recipe.id);
      toast({ title: "Receita excluída", description: "A receita foi removida com sucesso." });
      navigate('/');
    }
  };

  const handleDuplicate = () => {
    if (recipe) {
      const dup = duplicateRecipe(recipe.id);
      if (dup) {
        toast({ title: "Receita duplicada!", description: `"${dup.name}" foi criada.` });
        navigate(`/recipe/${dup.id}`);
      }
    }
  };

  const handleShare = async () => {
    if (!recipe) return;
    const ingredientsList = scaledIngredients
      .map(ing => `• ${ing.name} - ${ing.quantity} ${ing.unit}`)
      .join('\n');
    const text = `🍽️ ${recipe.name}\n\n📋 Ingredientes:\n${ingredientsList}\n\n👨‍🍳 Modo de Preparo:\n${recipe.preparation}`;
    if (navigator.share) {
      try { await navigator.share({ title: recipe.name, text }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copiado!", description: "Receita copiada para a área de transferência." });
    }
  };

  const handleMarkPrepared = () => {
    if (recipe) {
      markAsPrepared(recipe.id);
      toast({ title: "✅ Receita preparada!", description: "Registrado no seu histórico." });
    }
  };

  const handleAddToShoppingList = () => {
    if (!recipe) return;
    const ingredientNames = scaledIngredients.map(ing => ing.name);
    createList({
      description: `Compras - ${recipe.name}`,
      recipeId: recipe.id,
      recipeName: recipe.name,
      ingredientNames: [...new Set(ingredientNames)],
    });
    toast({ title: "🛒 Lista de compras criada!", description: `${ingredientNames.length} itens adicionados.` });
  };

  if (isLoading || !recipe) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="mb-4">
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>

        {/* Image */}
        {recipe.image ? (
          <div className="rounded-xl overflow-hidden mb-6">
            <img src={recipe.image} alt={recipe.name} className="w-full h-64 object-cover" />
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden mb-6 bg-gradient-to-br from-primary/10 to-accent/10 h-48 flex items-center justify-center">
            <span className="text-6xl">🍽️</span>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground">{recipe.name}</h1>
              <Badge variant="secondary">{recipe.category}</Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {recipe.prepTime && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {recipe.prepTime}
                </span>
              )}
              {recipe.servings && (
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {recipe.servings}
                </span>
              )}
            </div>
            {prepCount > 0 && (
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <History className="w-3 h-3" />
                Você já preparou esta receita {prepCount} vez{prepCount > 1 ? 'es' : ''}
              </p>
            )}
          </div>
        </div>

        {/* Primary actions */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <Button onClick={() => navigate(`/cook/${recipe.id}`)} className="h-11">
            <ChefHat className="w-4 h-4 mr-2" />
            Modo Cozinhar
          </Button>
          <Button variant="outline" onClick={handleMarkPrepared} className="h-11">
            <History className="w-4 h-4 mr-2" />
            Marcar como Preparada
          </Button>
        </div>

        {/* Secondary actions */}
        <div className="flex gap-2 flex-wrap mb-6">
          <Button variant="outline" size="sm" onClick={() => toggleFavorite(recipe.id)}>
            <Star className={`w-4 h-4 mr-1 ${recipe.favorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
            {recipe.favorite ? 'Favoritada' : 'Favoritar'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleAddToShoppingList}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            Lista de Compras
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/edit/${recipe.id}`)}>
            <Edit className="w-4 h-4 mr-1" />
            Editar
          </Button>
          <Button variant="outline" size="sm" onClick={handleDuplicate}>
            <Copy className="w-4 h-4 mr-1" />
            Duplicar
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-1" />
            Compartilhar
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="w-4 h-4 mr-1 text-destructive" />
            Excluir
          </Button>
        </div>

        <div className="space-y-6">
          {/* Ingredients with scaling */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Ingredientes</CardTitle>
                {originalServings && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setScaledServings(Math.max(1, (scaledServings || originalServings) - 1))}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-sm font-medium text-foreground min-w-[60px] text-center">
                      {scaledServings || originalServings} porções
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setScaledServings((scaledServings || originalServings) + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                    {scaledServings && scaledServings !== originalServings && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setScaledServings(null)}
                      >
                        <RotateCcw className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                )}
              </div>
              {scaledServings && scaledServings !== originalServings && (
                <p className="text-xs text-primary">
                  Quantidades ajustadas de {originalServings} para {scaledServings} porções
                </p>
              )}
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {scaledIngredients.map(ing => (
                  <li key={ing.id} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0"></span>
                    <span className="font-medium">{ing.name}</span>
                    <span className="text-muted-foreground">
                      - {ing.quantity} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Modo de Preparo</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-foreground">{recipe.preparation}</p>
            </CardContent>
          </Card>
        </div>

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir receita?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. A receita será removida permanentemente.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default RecipeDetail;

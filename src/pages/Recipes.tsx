import { useState } from 'react';
import { useRecipes } from '@/hooks/useRecipes';
import { RecipeCard } from '@/components/RecipeCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, Star, Globe, Link, ShoppingCart, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

const categories = ['Todas', 'Carnes', 'Massas', 'Saladas', 'Sobremesas', 'Bebidas', 'Lanches', 'Sopas', 'Acompanhamentos', 'Outros'];

const Recipes = () => {
  const navigate = useNavigate();
  const { recipes, searchRecipes, deleteRecipe, toggleFavorite } = useRecipes();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [showFavorites, setShowFavorites] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<string | null>(null);

  const handleDelete = () => {
    if (recipeToDelete) {
      deleteRecipe(recipeToDelete);
      toast({ title: "Receita excluída", description: "A receita foi removida com sucesso." });
      setRecipeToDelete(null);
    }
  };

  let displayedRecipes = searchQuery ? searchRecipes(searchQuery) : recipes;

  if (selectedCategory !== 'Todas') {
    displayedRecipes = displayedRecipes.filter(r => r.category === selectedCategory);
  }

  if (showFavorites) {
    displayedRecipes = displayedRecipes.filter(r => r.favorite);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-foreground">Minhas Receitas</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/shopping')}>
              <ShoppingCart className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Compras</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/history')}>
              <History className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Histórico</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/explore')}>
              <Globe className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Explorar</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/import')}>
              <Link className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Importar</span>
            </Button>
            <Button size="sm" onClick={() => navigate('/add')}>
              <Plus className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Nova Receita</span>
            </Button>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por nome, ingrediente ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            <Badge
              variant={showFavorites ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setShowFavorites(!showFavorites)}
            >
              <Star className={`w-3 h-3 mr-1 ${showFavorites ? 'fill-current' : ''}`} />
              Favoritas
            </Badge>
            {categories.map(cat => (
              <Badge
                key={cat}
                variant={selectedCategory === cat && !showFavorites ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedCategory(cat);
                }}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>

        {displayedRecipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {searchQuery || showFavorites ? 'Nenhuma receita encontrada' : 'Você ainda não tem receitas cadastradas'}
            </p>
            {!searchQuery && !showFavorites && (
              <Button onClick={() => navigate('/add')}>
                Adicionar Primeira Receita
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onView={() => navigate(`/recipe/${recipe.id}`)}
                onEdit={() => navigate(`/edit/${recipe.id}`)}
                onDelete={() => setRecipeToDelete(recipe.id)}
                onToggleFavorite={() => toggleFavorite(recipe.id)}
              />
            ))}
          </div>
        )}

        <AlertDialog open={!!recipeToDelete} onOpenChange={() => setRecipeToDelete(null)}>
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

export default Recipes;

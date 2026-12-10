import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { Recipe } from '@/types/recipe';
import { RecipeForm } from '@/components/RecipeForm';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

const EditRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipes, updateRecipe } = useRecipes();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const found = recipes.find(r => r.id === id);
    if (found) {
      setRecipe(found);
      setIsLoading(false);
    } else if (recipes.length > 0) {
      // Só redireciona se já carregou as receitas e não encontrou
      setIsLoading(false);
      navigate('/');
    } else {
      // Ainda está carregando
      setIsLoading(true);
    }
  }, [id, recipes, navigate]);

  const handleSubmit = (updates: any) => {
    if (recipe) {
      updateRecipe(recipe.id, updates);
      toast({
        title: "Receita atualizada!",
        description: "As alterações foram salvas com sucesso.",
      });
      navigate(`/recipe/${recipe.id}`);
    }
  };

  if (isLoading || !recipe) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(`/recipe/${recipe.id}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Editar Receita</h1>
        </div>

        <RecipeForm
          recipe={recipe}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/recipe/${recipe.id}`)}
        />
      </div>
    </div>
  );
};

export default EditRecipe;

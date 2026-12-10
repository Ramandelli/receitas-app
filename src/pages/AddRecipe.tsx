import { useNavigate } from 'react-router-dom';
import { useRecipes } from '@/hooks/useRecipes';
import { RecipeForm } from '@/components/RecipeForm';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

const AddRecipe = () => {
  const navigate = useNavigate();
  const { addRecipe } = useRecipes();

  const handleSubmit = (recipe: any) => {
    addRecipe(recipe);
    toast({
      title: "Receita salva!",
      description: "Sua receita foi adicionada com sucesso.",
    });
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Nova Receita</h1>
        </div>

        <RecipeForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/')}
        />
      </div>
    </div>
  );
};

export default AddRecipe;

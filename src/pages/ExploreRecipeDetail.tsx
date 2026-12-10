import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getMealDetails } from '@/services/mealdbService';
import { translateSingleRecipe } from '@/services/translationService';
import { useRecipes } from '@/hooks/useRecipes';
import { Recipe } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookmarkPlus, Star, Loader2, Clock, Users } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ExploreRecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addRecipe, recipes: localRecipes } = useRecipes();
  const [recipe, setRecipe] = useState<Recipe | null>(location.state?.recipe || null);
  const [loading, setLoading] = useState(!recipe);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    const loadAndTranslate = async () => {
      let recipeData = recipe;

      if (!recipeData && id) {
        setLoading(true);
        recipeData = await getMealDetails(`api-${id}`);
        setLoading(false);
      }

      if (recipeData) {
        setRecipe(recipeData);
        // Translate
        setTranslating(true);
        const translated = await translateSingleRecipe(recipeData);
        setRecipe(translated);
        setTranslating(false);
      }
    };

    loadAndTranslate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isAlreadySaved = () => {
    if (!recipe) return false;
    return localRecipes.some(r => r.name === recipe.name);
  };

  const handleSave = () => {
    if (!recipe) return;
    addRecipe({
      name: recipe.name,
      category: recipe.category,
      prepTime: recipe.prepTime,
      servings: recipe.servings,
      image: recipe.image,
      ingredients: recipe.ingredients,
      preparation: recipe.preparation,
      source: 'local',
      favorite: true,
    });
    toast({
      title: '⭐ Receita salva!',
      description: `"${recipe.name}" foi adicionada aos seus favoritos.`,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Receita não encontrada.</p>
      </div>
    );
  }

  const saved = isAlreadySaved();

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <Button variant="ghost" onClick={() => navigate('/explore')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        {recipe.image ? (
          <div className="rounded-xl overflow-hidden mb-6">
            <img src={recipe.image} alt={recipe.name} className="w-full h-64 object-cover" />
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden mb-6 bg-gradient-to-br from-primary/10 to-accent/10 h-48 flex items-center justify-center">
            <span className="text-6xl">🌍</span>
          </div>
        )}

        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground">{recipe.name}</h1>
              <Badge variant="secondary">{recipe.category}</Badge>
            </div>
            {translating && (
              <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                Traduzindo...
              </p>
            )}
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
          </div>
        </div>

        <div className="mb-6">
          <Button
            onClick={handleSave}
            disabled={saved}
            className="w-full"
            variant={saved ? 'secondary' : 'default'}
          >
            {saved ? (
              <>
                <Star className="w-4 h-4 mr-2 fill-current" />
                Já salva nos favoritos
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4 mr-2" />
                Salvar nos meus favoritos
              </>
            )}
          </Button>
        </div>

        <div className="space-y-6">
          {recipe.ingredients.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Ingredientes</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {recipe.ingredients.map(ing => (
                    <li key={ing.id} className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary shrink-0"></span>
                      <span className="font-medium">{ing.name}</span>
                      {(ing.quantity || ing.unit !== 'un') && (
                        <span className="text-muted-foreground">
                          - {ing.quantity} {ing.unit}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {recipe.preparation && (
            <Card>
              <CardHeader>
                <CardTitle>Modo de Preparo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-foreground">{recipe.preparation}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExploreRecipeDetail;

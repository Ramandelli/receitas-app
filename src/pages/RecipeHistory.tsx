import { useNavigate } from 'react-router-dom';
import { useRecipeHistory } from '@/hooks/useRecipeHistory';
import { useRecipes } from '@/hooks/useRecipes';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, History, Calendar } from 'lucide-react';

const RecipeHistory = () => {
  const navigate = useNavigate();
  const { history } = useRecipeHistory();
  const { recipes } = useRecipes();

  // Group by recipe, count, and get most recent
  const grouped = history.reduce<Record<string, { recipeId: string; count: number; lastPrepared: string }>>((acc, entry) => {
    if (!acc[entry.recipeId]) {
      acc[entry.recipeId] = { recipeId: entry.recipeId, count: 0, lastPrepared: entry.preparedAt };
    }
    acc[entry.recipeId].count++;
    if (entry.preparedAt > acc[entry.recipeId].lastPrepared) {
      acc[entry.recipeId].lastPrepared = entry.preparedAt;
    }
    return acc;
  }, {});

  const sortedEntries = Object.values(grouped).sort((a, b) => b.lastPrepared.localeCompare(a.lastPrepared));

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Histórico de Preparo</h1>
            <p className="text-sm text-muted-foreground">{history.length} preparos registrados</p>
          </div>
        </div>

        {sortedEntries.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">Nenhuma receita preparada ainda</p>
            <p className="text-sm text-muted-foreground">Marque receitas como preparadas para acompanhar aqui</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedEntries.map(entry => {
              const recipe = recipes.find(r => r.id === entry.recipeId);
              if (!recipe) return null;

              return (
                <Card
                  key={entry.recipeId}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                >
                  <CardContent className="py-3 px-4 flex items-center gap-4">
                    {recipe.image ? (
                      <img src={recipe.image} alt={recipe.name} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center shrink-0">
                        <span className="text-2xl">🍽️</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground truncate">{recipe.name}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(entry.lastPrepared)}
                        </span>
                      </div>
                    </div>
                    <div className="text-center shrink-0">
                      <p className="text-lg font-bold text-primary">{entry.count}x</p>
                      <p className="text-xs text-muted-foreground">preparada</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeHistory;

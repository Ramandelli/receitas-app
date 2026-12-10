import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchMeals, getMealsByCategory, getMealDetails, API_CATEGORIES } from '@/services/mealdbService';
import { translateRecipes, translateSingleRecipe } from '@/services/translationService';
import { useRecipes } from '@/hooks/useRecipes';
import { Recipe } from '@/types/recipe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { ArrowLeft, Search, Star, Loader2, BookmarkPlus, Eye, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Portuguese labels for API categories
const CATEGORY_LABELS: Record<string, string> = {
  Beef: 'Carne Bovina',
  Chicken: 'Frango',
  Dessert: 'Sobremesas',
  Lamb: 'Cordeiro',
  Miscellaneous: 'Diversos',
  Pasta: 'Massas',
  Pork: 'Porco',
  Seafood: 'Frutos do Mar',
  Side: 'Acompanhamentos',
  Starter: 'Entradas',
  Vegan: 'Vegano',
  Vegetarian: 'Vegetariano',
  Breakfast: 'Café da Manhã',
  Goat: 'Cabrito',
};

const ExploreRecipes = () => {
  const navigate = useNavigate();
  const { addRecipe, recipes: localRecipes } = useRecipes();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSelectedCategory(null);
    setHasSearched(true);
    const meals = await searchMeals(searchQuery);
    setResults(meals);
    setLoading(false);

    // Translate in background
    if (meals.length > 0) {
      setTranslating(true);
      const translated = await translateRecipes(meals);
      setResults(translated);
      setTranslating(false);
    }
  };

  const handleCategoryClick = async (cat: string) => {
    setLoading(true);
    setSelectedCategory(cat);
    setSearchQuery('');
    setHasSearched(true);
    const meals = await getMealsByCategory(cat);
    setResults(meals);
    setLoading(false);

    if (meals.length > 0) {
      setTranslating(true);
      const translated = await translateRecipes(meals);
      setResults(translated);
      setTranslating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const isAlreadySaved = (recipe: Recipe) => {
    return localRecipes.some(
      r => r.name === recipe.name || r.id === recipe.id.replace('api-', '')
    );
  };

  const handleSaveRecipe = async (recipe: Recipe) => {
    let fullRecipe = recipe;
    if (recipe.ingredients.length === 0) {
      setLoading(true);
      const details = await getMealDetails(recipe.id);
      if (details) {
        const translated = await translateSingleRecipe(details);
        fullRecipe = translated;
      }
      setLoading(false);
    }

    addRecipe({
      name: fullRecipe.name,
      category: fullRecipe.category,
      prepTime: fullRecipe.prepTime,
      servings: fullRecipe.servings,
      image: fullRecipe.image,
      ingredients: fullRecipe.ingredients,
      preparation: fullRecipe.preparation,
      source: 'local',
      favorite: true,
    });

    toast({
      title: '⭐ Receita salva!',
      description: `"${fullRecipe.name}" foi adicionada aos seus favoritos.`,
    });
  };

  const handleViewDetails = async (recipe: Recipe) => {
    if (recipe.ingredients.length === 0) {
      setLoading(true);
      const details = await getMealDetails(recipe.id);
      setLoading(false);
      if (details) {
        navigate(`/explore/${details.id.replace('api-', '')}`, { state: { recipe: details } });
        return;
      }
    }
    navigate(`/explore/${recipe.id.replace('api-', '')}`, { state: { recipe } });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Explorar Receitas</h1>
            <p className="text-sm text-muted-foreground">Descubra receitas do mundo inteiro, traduzidas para português</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar receitas (ex: chicken, pasta, cake...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buscar'}
          </Button>
        </div>

        {/* Categories in Portuguese */}
        <div className="flex gap-2 flex-wrap mb-6">
          {API_CATEGORIES.map(cat => (
            <Badge
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => handleCategoryClick(cat)}
            >
              {CATEGORY_LABELS[cat] || cat}
            </Badge>
          ))}
        </div>

        {/* Translating indicator */}
        {translating && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            Traduzindo receitas para português...
          </div>
        )}

        {/* Results */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!loading && hasSearched && results.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhuma receita encontrada. Tente outro termo.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map(recipe => {
              const saved = isAlreadySaved(recipe);
              return (
                <Card key={recipe.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
                  <div className="relative cursor-pointer" onClick={() => handleViewDetails(recipe)}>
                    <div className="aspect-video bg-muted overflow-hidden">
                      {recipe.image ? (
                        <img
                          src={recipe.image}
                          alt={recipe.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                          <span className="text-4xl">🌍</span>
                        </div>
                      )}
                    </div>
                    <Badge variant="secondary" className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm">
                      {recipe.category}
                    </Badge>
                  </div>

                  <CardContent className="pt-3 pb-2 cursor-pointer" onClick={() => handleViewDetails(recipe)}>
                    <h3 className="font-semibold text-foreground truncate text-base mb-1">{recipe.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {recipe.prepTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {recipe.prepTime}
                        </span>
                      )}
                      {recipe.ingredients.length > 0 && (
                        <span>{recipe.ingredients.length} ingredientes</span>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="pt-0 pb-3 gap-1.5">
                    <Button variant="default" size="sm" className="flex-1 h-8 text-xs" onClick={() => handleViewDetails(recipe)}>
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Ver
                    </Button>
                    <Button
                      variant={saved ? 'secondary' : 'outline'}
                      size="sm"
                      className="flex-1 h-8 text-xs"
                      onClick={() => !saved && handleSaveRecipe(recipe)}
                      disabled={saved}
                    >
                      {saved ? (
                        <>
                          <Star className="w-3.5 h-3.5 mr-1 fill-current" />
                          Salva
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5 mr-1" />
                          Salvar
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {!hasSearched && !loading && (
          <div className="text-center py-12">
            <span className="text-6xl mb-4 block">🌍</span>
            <p className="text-muted-foreground mb-2">Busque receitas internacionais ou escolha uma categoria</p>
            <p className="text-sm text-muted-foreground">As receitas serão traduzidas automaticamente para português</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreRecipes;

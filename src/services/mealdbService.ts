import { Recipe, Ingredient } from '@/types/recipe';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

const CACHE_KEY = 'chef-recipes-cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry {
  data: unknown;
  cachedAt: number;
}

interface CacheStore {
  [key: string]: CacheEntry;
}

const getCache = (key: string): unknown | null => {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (!stored) return null;
    const cache: CacheStore = JSON.parse(stored);
    const entry = cache[key];
    if (!entry) return null;
    if (Date.now() - entry.cachedAt > CACHE_DURATION) {
      delete cache[key];
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
};

const setCache = (key: string, data: unknown) => {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    const cache: CacheStore = stored ? JSON.parse(stored) : {};
    cache[key] = { data, cachedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // storage full, ignore
  }
};

const CATEGORY_MAP: Record<string, string> = {
  Beef: 'Carnes',
  Chicken: 'Carnes',
  Lamb: 'Carnes',
  Pork: 'Carnes',
  Goat: 'Carnes',
  Seafood: 'Carnes',
  Pasta: 'Massas',
  Vegetarian: 'Saladas',
  Vegan: 'Saladas',
  Dessert: 'Sobremesas',
  Starter: 'Lanches',
  Breakfast: 'Lanches',
  Side: 'Acompanhamentos',
  Miscellaneous: 'Outros',
};

const mapCategory = (apiCategory: string): string => {
  return CATEGORY_MAP[apiCategory] || 'Outros';
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const extractIngredients = (meal: any): Ingredient[] => {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (name) {
      const { quantity, unit } = parseMeasure(measure || '');
      ingredients.push({
        id: `${meal.idMeal}-ing-${i}`,
        name,
        quantity,
        unit,
      });
    }
  }
  return ingredients;
};

const parseMeasure = (measure: string): { quantity: string; unit: string } => {
  if (!measure) return { quantity: '', unit: 'un' };

  const unitMap: Record<string, string> = {
    g: 'g', gr: 'g', gram: 'g', grams: 'g',
    kg: 'kg', kilogram: 'kg',
    ml: 'ml', milliliter: 'ml',
    l: 'l', liter: 'l', litre: 'l', litres: 'l',
    cup: 'xícara(s)', cups: 'xícara(s)',
    tbsp: 'colher(es)', tablespoon: 'colher(es)', tablespoons: 'colher(es)',
    tsp: 'colher(es)', teaspoon: 'colher(es)', teaspoons: 'colher(es)',
    pinch: 'pitada(s)',
  };

  const match = measure.match(/^([\d/.\s]+)?\s*(.*)$/i);
  if (!match) return { quantity: measure, unit: 'un' };

  const quantity = match[1]?.trim() || '';
  const rawUnit = match[2]?.trim().toLowerCase() || '';

  const unit = unitMap[rawUnit] || (rawUnit || 'un');
  return { quantity, unit };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapMealToRecipe = (meal: any): Recipe => ({
  id: `api-${meal.idMeal}`,
  name: meal.strMeal,
  category: mapCategory(meal.strCategory || ''),
  prepTime: '',
  servings: '',
  image: meal.strMealThumb || '',
  ingredients: extractIngredients(meal),
  preparation: meal.strInstructions || '',
  source: 'api' as const,
  favorite: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const searchMeals = async (query: string): Promise<Recipe[]> => {
  const cacheKey = `search-${query.toLowerCase()}`;
  const cached = getCache(cacheKey);
  if (cached) return cached as Recipe[];

  try {
    const res = await fetch(`${BASE_URL}/search.php?s=${encodeURIComponent(query)}`);
    const data = await res.json();
    const recipes = (data.meals || []).map(mapMealToRecipe);
    setCache(cacheKey, recipes);
    return recipes;
  } catch (error) {
    console.error('Erro ao buscar receitas:', error);
    return [];
  }
};

export const getMealsByCategory = async (category: string): Promise<Recipe[]> => {
  const cacheKey = `category-${category.toLowerCase()}`;
  const cached = getCache(cacheKey);
  if (cached) return cached as Recipe[];

  try {
    const res = await fetch(`${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`);
    const data = await res.json();
    // filter endpoint only returns basic info, need to fetch details
    const meals = data.meals || [];
    const recipes: Recipe[] = meals.map((meal: { idMeal: string; strMeal: string; strMealThumb: string }) => ({
      id: `api-${meal.idMeal}`,
      name: meal.strMeal,
      category: mapCategory(category),
      prepTime: '',
      servings: '',
      image: meal.strMealThumb || '',
      ingredients: [],
      preparation: '',
      source: 'api' as const,
      favorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    setCache(cacheKey, recipes);
    return recipes;
  } catch (error) {
    console.error('Erro ao buscar por categoria:', error);
    return [];
  }
};

export const getMealDetails = async (id: string): Promise<Recipe | null> => {
  const mealId = id.replace('api-', '');
  const cacheKey = `detail-${mealId}`;
  const cached = getCache(cacheKey);
  if (cached) return cached as Recipe;

  try {
    const res = await fetch(`${BASE_URL}/lookup.php?i=${mealId}`);
    const data = await res.json();
    if (!data.meals?.[0]) return null;
    const recipe = mapMealToRecipe(data.meals[0]);
    setCache(cacheKey, recipe);
    return recipe;
  } catch (error) {
    console.error('Erro ao buscar detalhes:', error);
    return null;
  }
};

export const getRandomMeal = async (): Promise<Recipe | null> => {
  try {
    const res = await fetch(`${BASE_URL}/random.php`);
    const data = await res.json();
    if (!data.meals?.[0]) return null;
    return mapMealToRecipe(data.meals[0]);
  } catch {
    return null;
  }
};

export const API_CATEGORIES = [
  'Beef', 'Chicken', 'Dessert', 'Lamb', 'Miscellaneous',
  'Pasta', 'Pork', 'Seafood', 'Side', 'Starter', 'Vegan', 'Vegetarian', 'Breakfast', 'Goat',
];

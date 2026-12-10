import { supabase } from '@/integrations/supabase/client';
import { Recipe } from '@/types/recipe';

const TRANSLATION_CACHE_KEY = 'chef-translation-cache';
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

interface TranslationCache {
  [key: string]: { data: Recipe; cachedAt: number };
}

const getTranslationCache = (): TranslationCache => {
  try {
    const stored = localStorage.getItem(TRANSLATION_CACHE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const setTranslationCache = (cache: TranslationCache) => {
  try {
    localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // storage full
  }
};

export const translateRecipes = async (recipes: Recipe[]): Promise<Recipe[]> => {
  if (recipes.length === 0) return [];

  const cache = getTranslationCache();
  const now = Date.now();
  const needsTranslation: Recipe[] = [];
  const result: (Recipe | null)[] = new Array(recipes.length).fill(null);

  // Check cache first
  recipes.forEach((recipe, idx) => {
    const cached = cache[recipe.id];
    if (cached && now - cached.cachedAt < CACHE_DURATION) {
      result[idx] = cached.data;
    } else {
      needsTranslation.push(recipe);
    }
  });

  if (needsTranslation.length === 0) {
    return result as Recipe[];
  }

  try {
    const { data, error } = await supabase.functions.invoke('translate-recipes', {
      body: { recipes: needsTranslation },
    });

    if (error) {
      console.error('Translation error:', error);
      // Return originals on error
      return recipes;
    }

    const translated: Recipe[] = data?.translated || needsTranslation;

    // Update cache and fill results
    const updatedCache = { ...cache };
    let translatedIdx = 0;

    recipes.forEach((recipe, idx) => {
      if (result[idx] === null) {
        const translatedRecipe = translated[translatedIdx] || recipe;
        result[idx] = translatedRecipe;
        updatedCache[recipe.id] = { data: translatedRecipe, cachedAt: now };
        translatedIdx++;
      }
    });

    setTranslationCache(updatedCache);
    return result as Recipe[];
  } catch (err) {
    console.error('Translation request failed:', err);
    return recipes;
  }
};

export const translateSingleRecipe = async (recipe: Recipe): Promise<Recipe> => {
  const results = await translateRecipes([recipe]);
  return results[0];
};

import { useState, useEffect } from 'react';
import { Recipe } from '@/types/recipe';

const STORAGE_KEY = 'chef-recipes';

export const useRecipes = () => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecipes(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Erro ao carregar receitas:', error);
    }
  };

  const saveRecipes = (newRecipes: Recipe[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecipes));
      setRecipes(newRecipes);
    } catch (error) {
      console.error('Erro ao salvar receitas:', error);
    }
  };

  const addRecipe = (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newRecipe: Recipe = {
      ...recipe,
      id: Date.now().toString(),
      source: recipe.source || 'local',
      favorite: recipe.favorite || false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveRecipes([...recipes, newRecipe]);
    return newRecipe;
  };

  const updateRecipe = (id: string, updates: Partial<Recipe>) => {
    const updatedRecipes = recipes.map(recipe =>
      recipe.id === id
        ? { ...recipe, ...updates, updatedAt: new Date().toISOString() }
        : recipe
    );
    saveRecipes(updatedRecipes);
  };

  const deleteRecipe = (id: string) => {
    saveRecipes(recipes.filter(recipe => recipe.id !== id));
  };

  const toggleFavorite = (id: string) => {
    const updatedRecipes = recipes.map(recipe =>
      recipe.id === id
        ? { ...recipe, favorite: !recipe.favorite, updatedAt: new Date().toISOString() }
        : recipe
    );
    saveRecipes(updatedRecipes);
  };

  const duplicateRecipe = (id: string) => {
    const original = recipes.find(r => r.id === id);
    if (!original) return null;
    const duplicate: Recipe = {
      ...original,
      id: Date.now().toString(),
      name: `${original.name} (cópia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveRecipes([...recipes, duplicate]);
    return duplicate;
  };

  const searchRecipes = (query: string): Recipe[] => {
    if (!query.trim()) return recipes;
    
    const lowerQuery = query.toLowerCase();
    return recipes.filter(recipe => {
      const nameMatch = recipe.name.toLowerCase().includes(lowerQuery);
      const ingredientMatch = recipe.ingredients.some(ing =>
        ing.name.toLowerCase().includes(lowerQuery)
      );
      const categoryMatch = recipe.category.toLowerCase().includes(lowerQuery);
      return nameMatch || ingredientMatch || categoryMatch;
    });
  };

  return {
    recipes,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    toggleFavorite,
    duplicateRecipe,
    searchRecipes,
  };
};

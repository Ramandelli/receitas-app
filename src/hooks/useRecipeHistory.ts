import { useState, useEffect } from 'react';

export interface HistoryEntry {
  recipeId: string;
  preparedAt: string;
}

const STORAGE_KEY = 'chef-recipe-history';

export const useRecipeHistory = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const save = (entries: HistoryEntry[]) => {
    setHistory(entries);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch { /* ignore */ }
  };

  const markAsPrepared = (recipeId: string) => {
    const entry: HistoryEntry = {
      recipeId,
      preparedAt: new Date().toISOString(),
    };
    save([entry, ...history]);
  };

  const getCountForRecipe = (recipeId: string): number => {
    return history.filter(h => h.recipeId === recipeId).length;
  };

  const getHistoryForRecipe = (recipeId: string): HistoryEntry[] => {
    return history.filter(h => h.recipeId === recipeId);
  };

  return { history, markAsPrepared, getCountForRecipe, getHistoryForRecipe };
};

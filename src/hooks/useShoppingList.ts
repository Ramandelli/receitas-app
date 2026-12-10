import { useState, useEffect } from 'react';

export interface ShoppingListItem {
  id: string;
  name: string;
  checked: boolean;
  price: number;
  quantity: number;
  unit: 'UN' | 'KG' | 'L';
}

export interface ShoppingList {
  id: string;
  description: string;
  recipeId?: string;
  recipeName?: string;
  items: ShoppingListItem[];
  status: 'pending' | 'completed';
  createdAt: string;
  completedAt?: string;
  totalSpent: number;
}

const STORAGE_KEY = 'chef-shopping-lists';

export const useShoppingList = () => {
  const [lists, setLists] = useState<ShoppingList[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setLists(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const save = (newLists: ShoppingList[]) => {
    setLists(newLists);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newLists));
    } catch { /* ignore */ }
  };

  const createList = (data: {
    description: string;
    recipeId?: string;
    recipeName?: string;
    ingredientNames: string[];
  }): ShoppingList => {
    const newList: ShoppingList = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      description: data.description,
      recipeId: data.recipeId,
      recipeName: data.recipeName,
      items: data.ingredientNames.map(name => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        checked: false,
        price: 0,
        quantity: 1,
        unit: 'UN' as const,
      })),
      status: 'pending',
      createdAt: new Date().toISOString(),
      totalSpent: 0,
    };
    save([newList, ...lists]);
    return newList;
  };

  const updateListItem = (listId: string, itemId: string, updates: Partial<ShoppingListItem>) => {
    const updated = lists.map(list => {
      if (list.id !== listId) return list;
      const newItems = list.items.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      );
      const totalSpent = newItems.reduce((sum, i) => sum + (i.checked ? i.price * i.quantity : 0), 0);
      return { ...list, items: newItems, totalSpent };
    });
    save(updated);
  };

  const toggleItemCheck = (listId: string, itemId: string) => {
    const list = lists.find(l => l.id === listId);
    const item = list?.items.find(i => i.id === itemId);
    if (item) {
      updateListItem(listId, itemId, { checked: !item.checked });
    }
  };

  const finalizeList = (listId: string) => {
    const updated = lists.map(list => {
      if (list.id !== listId) return list;
      const totalSpent = list.items.reduce((sum, i) => sum + (i.checked ? i.price * i.quantity : 0), 0);
      return { ...list, status: 'completed' as const, completedAt: new Date().toISOString(), totalSpent };
    });
    save(updated);
  };

  const deleteList = (listId: string) => {
    save(lists.filter(l => l.id !== listId));
  };

  const getSpending = (filter: 'day' | 'month' | 'year') => {
    const now = new Date();
    return lists
      .filter(l => l.status === 'completed' && l.completedAt)
      .filter(l => {
        const d = new Date(l.completedAt!);
        if (filter === 'day') return d.toDateString() === now.toDateString();
        if (filter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        return d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, l) => sum + l.totalSpent, 0);
  };

  return { lists, createList, updateListItem, toggleItemCheck, finalizeList, deleteList, getSpending };
};

export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  prepTime: string;
  servings: string;
  image?: string;
  ingredients: Ingredient[];
  preparation: string;
  source?: 'local' | 'api';
  favorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

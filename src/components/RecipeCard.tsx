import { Recipe } from '@/types/recipe';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Users, Eye, Edit, Trash2, Star } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export const RecipeCard = ({ recipe, onView, onEdit, onDelete, onToggleFavorite }: RecipeCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
      <div className="relative cursor-pointer" onClick={onView}>
        <div className="aspect-video bg-muted overflow-hidden">
          {recipe.image ? (
            <img
              src={recipe.image}
              alt={recipe.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
              <span className="text-4xl">🍽️</span>
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
        >
          <Star
            className={`w-5 h-5 ${recipe.favorite ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
          />
        </button>
        <Badge variant="secondary" className="absolute bottom-2 left-2 bg-background/80 backdrop-blur-sm">
          {recipe.category}
        </Badge>
      </div>

      <CardContent className="pt-3 pb-2 cursor-pointer" onClick={onView}>
        <h3 className="font-semibold text-foreground truncate text-base mb-1">{recipe.name}</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {recipe.prepTime && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {recipe.prepTime}
            </span>
          )}
          {recipe.servings && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {recipe.servings}
            </span>
          )}
          <span>{recipe.ingredients.length} ingrediente{recipe.ingredients.length !== 1 ? 's' : ''}</span>
        </div>
      </CardContent>

      <CardFooter className="pt-0 pb-3 gap-1.5">
        <Button variant="default" size="sm" className="flex-1 h-8 text-xs" onClick={onView}>
          <Eye className="w-3.5 h-3.5 mr-1" />
          Ver
        </Button>
        <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={onEdit}>
          <Edit className="w-3.5 h-3.5 mr-1" />
          Editar
        </Button>
        <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={onDelete}>
          <Trash2 className="w-3.5 h-3.5 text-destructive" />
        </Button>
      </CardFooter>
    </Card>
  );
};

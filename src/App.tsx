import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AddRecipe from "./pages/AddRecipe";
import RecipeDetail from "./pages/RecipeDetail";
import EditRecipe from "./pages/EditRecipe";
import ExploreRecipes from "./pages/ExploreRecipes";
import ExploreRecipeDetail from "./pages/ExploreRecipeDetail";
import ImportRecipe from "./pages/ImportRecipe";
import CookingMode from "./pages/CookingMode";
import ShoppingList from "./pages/ShoppingList";
import ShoppingCreate from "./pages/ShoppingCreate";
import ShoppingBuy from "./pages/ShoppingBuy";
import RecipeHistory from "./pages/RecipeHistory";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/add" element={<AddRecipe />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          <Route path="/edit/:id" element={<EditRecipe />} />
          <Route path="/explore" element={<ExploreRecipes />} />
          <Route path="/explore/:id" element={<ExploreRecipeDetail />} />
          <Route path="/import" element={<ImportRecipe />} />
          <Route path="/cook/:id" element={<CookingMode />} />
          <Route path="/shopping" element={<ShoppingList />} />
          <Route path="/shopping/create" element={<ShoppingCreate />} />
          <Route path="/shopping/buy/:id" element={<ShoppingBuy />} />
          <Route path="/history" element={<RecipeHistory />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

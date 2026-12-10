import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShoppingList } from '@/hooks/useShoppingList';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Plus, ShoppingCart, Trash2, CheckCircle2, Clock, DollarSign } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const ShoppingList = () => {
  const navigate = useNavigate();
  const { lists, deleteList, getSpending } = useShoppingList();
  const [spendingFilter, setSpendingFilter] = useState<'day' | 'month' | 'year'>('month');
  const [listToDelete, setListToDelete] = useState<string | null>(null);

  const pendingLists = lists.filter(l => l.status === 'pending');
  const completedLists = lists.filter(l => l.status === 'completed');
  const spending = getSpending(spendingFilter);

  const handleDelete = () => {
    if (listToDelete) {
      deleteList(listToDelete);
      toast({ title: 'Lista removida' });
      setListToDelete(null);
    }
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">Lista de Compras</h1>
          </div>
          <Button size="sm" onClick={() => navigate('/shopping/create')}>
            <Plus className="w-4 h-4 mr-1" />
            Nova Lista
          </Button>
        </div>

        {/* Spending Summary */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">Total Gasto</span>
              </div>
              <div className="flex gap-1">
                {(['day', 'month', 'year'] as const).map(f => (
                  <Badge
                    key={f}
                    variant={spendingFilter === f ? 'default' : 'outline'}
                    className="cursor-pointer text-xs"
                    onClick={() => setSpendingFilter(f)}
                  >
                    {f === 'day' ? 'Hoje' : f === 'month' ? 'Mês' : 'Ano'}
                  </Badge>
                ))}
              </div>
            </div>
            <p className="text-3xl font-bold text-primary">{formatCurrency(spending)}</p>
          </CardContent>
        </Card>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="pending" className="flex-1">
              <Clock className="w-4 h-4 mr-1" />
              Pendentes ({pendingLists.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex-1">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Finalizadas ({completedLists.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-3 mt-4">
            {pendingLists.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">Nenhuma lista pendente</p>
                <Button size="sm" onClick={() => navigate('/shopping/create')}>
                  <Plus className="w-4 h-4 mr-1" /> Criar Lista
                </Button>
              </div>
            ) : (
              pendingLists.map(list => (
                <Card key={list.id} className="cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => navigate(`/shopping/buy/${list.id}`)}>
                  <CardContent className="py-3 px-4 flex items-center gap-3">
                    <ShoppingCart className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{list.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(list.createdAt)} • {list.items.length} itens
                        {list.recipeName && ` • 📖 ${list.recipeName}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {list.items.filter(i => i.checked).length}/{list.items.length} marcados
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0"
                      onClick={(e) => { e.stopPropagation(); setListToDelete(list.id); }}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-3 mt-4">
            {completedLists.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhuma lista finalizada ainda</p>
              </div>
            ) : (
              completedLists.map(list => (
                <Card key={list.id} className="opacity-80">
                  <CardContent className="py-3 px-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{list.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {list.completedAt && formatDate(list.completedAt)} • {list.items.length} itens
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-primary">{formatCurrency(list.totalSpent)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0"
                      onClick={() => setListToDelete(list.id)}>
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>

        <AlertDialog open={!!listToDelete} onOpenChange={() => setListToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir lista?</AlertDialogTitle>
              <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default ShoppingList;

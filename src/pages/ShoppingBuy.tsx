import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useShoppingList } from '@/hooks/useShoppingList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, CheckCircle2, ShoppingCart } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const ShoppingBuy = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { lists, toggleItemCheck, updateListItem, finalizeList } = useShoppingList();
  const [showFinalize, setShowFinalize] = useState(false);

  const list = lists.find(l => l.id === id);

  if (!list) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Lista não encontrada</p>
          <Button onClick={() => navigate('/shopping')}>Voltar</Button>
        </div>
      </div>
    );
  }

  const unchecked = list.items.filter(i => !i.checked);
  const checked = list.items.filter(i => i.checked);
  const currentTotal = list.items.reduce((sum, i) => sum + (i.checked ? i.price * i.quantity : 0), 0);

  const handleFinalize = () => {
    finalizeList(list.id);
    toast({ title: 'Lista finalizada!', description: `Total: ${formatCurrency(currentTotal)}` });
    navigate('/shopping');
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const isCompleted = list.status === 'completed';

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/shopping')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-foreground truncate">{list.description}</h1>
            <p className="text-xs text-muted-foreground">
              {list.items.length} itens • {checked.length} marcados
            </p>
          </div>
        </div>

        {/* Running total */}
        <Card className="mb-4">
          <CardContent className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-foreground">Total parcial</span>
            </div>
            <span className="text-xl font-bold text-primary">{formatCurrency(currentTotal)}</span>
          </CardContent>
        </Card>

        {/* Unchecked items */}
        {unchecked.length > 0 && (
          <div className="space-y-2 mb-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">A comprar ({unchecked.length})</p>
            {unchecked.map(item => (
              <Card key={item.id}>
                <CardContent className="py-3 px-4 space-y-2">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={false}
                      disabled={isCompleted}
                      onCheckedChange={() => toggleItemCheck(list.id, item.id)}
                    />
                    <span className="font-medium text-foreground flex-1">{item.name}</span>
                  </div>
                  <div className="flex gap-2 ml-7">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Valor"
                        step="0.01"
                        min="0"
                        value={item.price || ''}
                        disabled={isCompleted}
                        onChange={(e) => updateListItem(list.id, item.id, { price: parseFloat(e.target.value) || 0 })}
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="w-20">
                      <Input
                        type="number"
                        placeholder="Qtd"
                        step="0.01"
                        min="0"
                        value={item.quantity || ''}
                        disabled={isCompleted}
                        onChange={(e) => updateListItem(list.id, item.id, { quantity: parseFloat(e.target.value) || 0 })}
                        className="h-8 text-sm"
                      />
                    </div>
                    <Select
                      value={item.unit}
                      disabled={isCompleted}
                      onValueChange={(val) => updateListItem(list.id, item.id, { unit: val as 'UN' | 'KG' | 'L' })}
                    >
                      <SelectTrigger className="w-20 h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UN">UN</SelectItem>
                        <SelectItem value="KG">KG</SelectItem>
                        <SelectItem value="L">L</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Checked items */}
        {checked.length > 0 && (
          <div className="space-y-2 mb-6">
            <p className="text-sm font-medium text-muted-foreground mb-2">No carrinho ({checked.length})</p>
            {checked.map(item => (
              <Card key={item.id} className="opacity-70">
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={true}
                      disabled={isCompleted}
                      onCheckedChange={() => toggleItemCheck(list.id, item.id)}
                    />
                    <span className="text-foreground line-through flex-1">{item.name}</span>
                    <span className="text-sm font-medium text-primary">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Finalize button */}
        {!isCompleted && (
          <Button className="w-full" onClick={() => setShowFinalize(true)}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Finalizar Compra
          </Button>
        )}

        <AlertDialog open={showFinalize} onOpenChange={setShowFinalize}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Finalizar compra?</AlertDialogTitle>
              <AlertDialogDescription>
                Total: {formatCurrency(currentTotal)}. A lista será marcada como concluída.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleFinalize}>Finalizar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default ShoppingBuy;

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchCardResult } from '@/services/api';

interface AddCardModalProps {
  card: SearchCardResult | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (cardId: string, quantity: number, price?: number) => Promise<void>;
}

export const AddCardModal = ({ card, isOpen, onClose, onConfirm }: AddCardModalProps) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [price, setPrice] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    if (!card) return;
    
    setIsLoading(true);
    try {
      const priceValue = price ? parseFloat(price) : undefined;
      await onConfirm(card.id, quantity, priceValue);
      handleClose();
    } catch (error) {
      console.error('Erro ao adicionar carta:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setQuantity(1);
    setPrice('');
    onClose();
  };

  if (!card) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Carta à Coleção</DialogTitle>
          <DialogDescription>
            Adicione a carta selecionada à sua coleção com quantidade e preço opcionais.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-4">
          <img 
            src={card.image} 
            alt={card.name}
            className="w-48 h-auto rounded-lg shadow-lg"
          />
          <h3 className="font-bold text-lg">{card.name}</h3>
        </div>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantidade
            </Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">
              Preço (R$)
            </Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="Opcional"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? 'Adicionando...' : 'Adicionar à Coleção'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

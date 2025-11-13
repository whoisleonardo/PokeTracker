import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PokemonCard as PokemonCardType } from '@/services/api';
import { Link } from 'react-router-dom';

interface PokemonCardProps {
  card: PokemonCardType;
  quantity?: number;
  price?: number;
  showQuantity?: boolean;
  clickable?: boolean; // Nova prop para controlar se é clicável
}

export const PokemonCard = ({ card, quantity, price, showQuantity = false, clickable = true }: PokemonCardProps) => {
  const cardContent = (
    <Card className={`overflow-hidden transition-all ${clickable ? 'hover:shadow-lg hover:scale-105 cursor-pointer' : ''}`}>
      <CardContent className="p-0">
        <div className="relative">
          <img 
            src={card.images.small} 
            alt={card.name}
            className="w-full h-auto"
          />
          {showQuantity && quantity && quantity > 1 && (
            <Badge 
              className="absolute top-2 right-2 bg-primary text-primary-foreground"
            >
              x{quantity}
            </Badge>
          )}
        </div>
        <div className="p-3 space-y-2">
          <h3 className="font-semibold text-sm truncate">{card.name}</h3>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{card.set.name}</span>
            <span>#{card.number}</span>
          </div>
          <div className="flex items-center justify-between">
            {card.rarity && (
              <Badge variant="secondary" className="text-xs">
                {card.rarity}
              </Badge>
            )}
            {price !== undefined && price > 0 && (
              <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                R$ {price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  // Se clickable é true, envolve em Link, senão retorna apenas o card
  return clickable ? (
    <Link to={`/card/${card.id}`}>
      {cardContent}
    </Link>
  ) : (
    cardContent
  );
};

import { Card, CardContent } from '@/components/ui/card';
import { SearchCardResult } from '@/services/api';

interface SearchCardItemProps {
  card: SearchCardResult;
  onClick: () => void;
}

export const SearchCardItem = ({ card, onClick }: SearchCardItemProps) => {
  return (
    <Card 
      className="overflow-hidden transition-all hover:shadow-lg hover:scale-105 cursor-pointer max-w-[200px] mx-auto"
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="relative">
          <img 
            src={card.image} 
            alt={card.name}
            className="w-full h-auto"
          />
        </div>
        <div className="p-2">
          <h3 className="font-semibold text-xs text-center">{card.name}</h3>
        </div>
      </CardContent>
    </Card>
  );
};

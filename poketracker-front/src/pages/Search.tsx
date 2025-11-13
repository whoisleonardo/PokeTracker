import { useState, useEffect, useMemo, useRef } from 'react';
import { Navbar } from '@/components/Navbar';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { cardService, collectionService, SearchCardResult } from '@/services/api';
import { SearchCardItem } from '@/components/SearchCardItem';
import { AddCardModal } from '@/components/AddCardModal';
import { Search as SearchIcon, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useDebounce } from '@/hooks/use-debounce';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';

// Cache de resultados
const searchCache = new Map<string, SearchCardResult[]>();

const ITEMS_PER_PAGE = 20;

export default function Search() {
  const [cardName, setCardName] = useState('');
  const [allCards, setAllCards] = useState<SearchCardResult[]>([]);
  const [displayedCards, setDisplayedCards] = useState<SearchCardResult[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedCard, setSelectedCard] = useState<SearchCardResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const { toast } = useToast();
  
  const debouncedCardName = useDebounce(cardName, 400);
  const hasSearched = useRef(false);

  // Busca automática com debounce
  useEffect(() => {
    const performSearch = async () => {
      const searchTerm = debouncedCardName.trim();
      
      if (!searchTerm) {
        setAllCards([]);
        setDisplayedCards([]);
        setCurrentPage(0);
        hasSearched.current = false;
        return;
      }

      // Verifica cache primeiro
      const cached = searchCache.get(searchTerm.toLowerCase());
      if (cached) {
        console.log('✅ Usando cache para:', searchTerm);
        setAllCards(cached);
        setDisplayedCards(cached.slice(0, ITEMS_PER_PAGE));
        setCurrentPage(0);
        hasSearched.current = true;
        
        if (cached.length > 0) {
          toast({
            title: 'Cartas encontradas!',
            description: `${cached.length} carta(s) encontrada(s) (cache).`,
          });
        }
        return;
      }

      setIsLoading(true);
      try {
        const data = await cardService.searchCardsByName(searchTerm);
        
        // Salva no cache
        searchCache.set(searchTerm.toLowerCase(), data);
        
        setAllCards(data);
        setDisplayedCards(data.slice(0, ITEMS_PER_PAGE));
        setCurrentPage(0);
        hasSearched.current = true;
        
        if (data.length === 0) {
          toast({
            title: 'Nenhuma carta encontrada',
            description: 'Tente outro nome ou verifique a ortografia em inglês',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Cartas encontradas!',
            description: `${data.length} carta(s) encontrada(s).`,
          });
        }
      } catch (error: any) {
        setAllCards([]);
        setDisplayedCards([]);
        toast({
          title: 'Erro na busca',
          description: error.response?.data?.message || 'Verifique o nome e tente novamente',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedCardName, toast]);

  // Carrega mais itens
  const loadMore = () => {
    if (isLoadingMore) return;
    
    setIsLoadingMore(true);
    setTimeout(() => {
      const nextPage = currentPage + 1;
      const start = 0;
      const end = (nextPage + 1) * ITEMS_PER_PAGE;
      const newCards = allCards.slice(start, end);
      
      setDisplayedCards(newCards);
      setCurrentPage(nextPage);
      setIsLoadingMore(false);
    }, 300);
  };

  const hasMore = useMemo(() => {
    return displayedCards.length < allCards.length;
  }, [displayedCards.length, allCards.length]);

  const loadMoreRef = useInfiniteScroll({
    hasMore,
    isLoading: isLoadingMore,
    onLoadMore: loadMore,
  });

  const handleCardClick = (card: SearchCardResult) => {
    setSelectedCard(card);
    setIsModalOpen(true);
  };

  const handleAddCard = async (cardId: string, quantity: number, price?: number) => {
    try {
      await collectionService.addCard(cardId, quantity, price);
      toast({
        title: 'Carta adicionada!',
        description: `${selectedCard?.name} foi adicionada à sua coleção.`,
      });
    } catch (error: any) {
      toast({
        title: 'Erro ao adicionar carta',
        description: error.response?.data?.message || 'Tente novamente mais tarde',
        variant: 'destructive',
      });
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Buscar Cartas</h1>
          <p className="text-muted-foreground text-lg">
            Pesquise pelo nome da carta em <strong>INGLÊS</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Buscar por Nome</CardTitle>
              <CardDescription>
                ⚠️ Digite o nome da carta em inglês
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="card-name">Nome da Carta (em inglês)</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="card-name"
                      type="text"
                      placeholder="ex: Pikachu, Charizard, Mewtwo"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                    {isLoading && (
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    )}
                  </div>
                  {allCards.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Mostrando {displayedCards.length} de {allCards.length} cartas
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div>
            {displayedCards.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {displayedCards.map((card, index) => (
                    <SearchCardItem 
                      key={`${card.id}-${index}`} 
                      card={card}
                      onClick={() => handleCardClick(card)}
                    />
                  ))}
                </div>
                
                {/* Trigger para infinite scroll */}
                {hasMore && (
                  <div ref={loadMoreRef} className="py-8 text-center">
                    {isLoadingMore && (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-muted-foreground">Carregando mais cartas...</span>
                      </div>
                    )}
                  </div>
                )}
                
                {!hasMore && allCards.length > ITEMS_PER_PAGE && (
                  <div className="py-8 text-center">
                    <p className="text-muted-foreground">
                      ✅ Todas as {allCards.length} cartas foram carregadas
                    </p>
                  </div>
                )}
              </>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg mb-2">
                    {isLoading ? 'Buscando cartas...' : 'Digite para buscar cartas'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isLoading ? 'Aguarde...' : '🇺🇸 Lembre-se: use o nome em inglês!'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <AddCardModal
        card={selectedCard}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleAddCard}
      />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { PokemonCard } from '@/components/PokemonCard';
import { collectionService, CollectionCard, cardService } from '@/services/api';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Chave para o cache no localStorage
const COLLECTION_CACHE_KEY = 'collection_cache';
const COLLECTION_CACHE_TIMESTAMP_KEY = 'collection_cache_timestamp';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos em millisegundos

export default function Collection() {
  const [collection, setCollection] = useState<CollectionCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadCollection = async (forceRefresh = false) => {
    try {
      console.log('🔍 [Collection] Carregando coleção...');
      
      // Verificar cache primeiro (se não for refresh forçado)
      if (!forceRefresh) {
        const cachedData = localStorage.getItem(COLLECTION_CACHE_KEY);
        const cacheTimestamp = localStorage.getItem(COLLECTION_CACHE_TIMESTAMP_KEY);
        
        if (cachedData && cacheTimestamp) {
          const now = Date.now();
          const timestamp = parseInt(cacheTimestamp, 10);
          
          // Se o cache ainda é válido (menos de 5 minutos)
          if (now - timestamp < CACHE_DURATION) {
            console.log('✅ [Collection] Carregando do cache (válido por mais', 
              Math.round((CACHE_DURATION - (now - timestamp)) / 1000), 'segundos)');
            const parsedCache = JSON.parse(cachedData);
            setCollection(parsedCache);
            setIsLoading(false);
            return;
          } else {
            console.log('⏰ [Collection] Cache expirado, buscando dados atualizados...');
          }
        }
      }
      
      const data = await collectionService.getCollection();
      console.log('📦 [Collection] Dados recebidos do backend:', data);
      console.log('📊 [Collection] Quantidade de itens:', data.length);
      
      // Buscar detalhes de cada carta
      const collectionWithDetails = await Promise.all(
        data.map(async (item: any) => {
          try {
            console.log(`🔎 [Collection] Buscando detalhes da carta ${item.cardApiId}...`);
            const card = await cardService.getCardDetails(item.cardApiId);
            console.log(`✅ [Collection] Detalhes da carta ${item.cardApiId}:`, card);
            return { ...item, card };
          } catch (error) {
            console.error(`❌ [Collection] Erro ao carregar carta ${item.cardApiId}:`, error);
            return item;
          }
        })
      );
      
      console.log('✅ [Collection] Coleção completa com detalhes:', collectionWithDetails);
      
      localStorage.setItem(COLLECTION_CACHE_KEY, JSON.stringify(collectionWithDetails));
      localStorage.setItem(COLLECTION_CACHE_TIMESTAMP_KEY, Date.now().toString());
      console.log('💾 [Collection] Coleção salva no cache');
      
      setCollection(collectionWithDetails);
    } catch (error: any) {
      console.error('❌ [Collection] Erro ao carregar coleção:', error);
      console.error('❌ [Collection] Detalhes do erro:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      toast({
        title: 'Erro ao carregar coleção',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCollection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando coleção...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Minha Coleção</h1>
          <p className="text-muted-foreground text-lg">
            {collection.length} {collection.length === 1 ? 'carta' : 'cartas'} na coleção
          </p>
        </div>

        {collection.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Sua coleção está vazia</h2>
              <p className="text-muted-foreground mb-4">
                Busque e adicione cartas para começar sua coleção!
              </p>
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-4 text-xs text-left bg-muted p-4 rounded">
                  <p className="font-semibold mb-2">Debug Info:</p>
                  <p>• Coleção carregada: {collection.length} itens</p>
                  <p>• Verifique o console do navegador para mais detalhes</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {collection.map((item) => (
              item.card && (
                <PokemonCard
                  key={item.id}
                  card={item.card}
                  quantity={item.quantity}
                  price={item.price}
                  showQuantity
                  clickable={false}
                />
              )
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

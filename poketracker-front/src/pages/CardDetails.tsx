import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cardService, collectionService, PokemonCard, CollectionCard } from '@/services/api';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function CardDetails() {
  const { cardId } = useParams<{ cardId: string }>();
  const navigate = useNavigate();
  const [card, setCard] = useState<PokemonCard | null>(null);
  const [collectionItem, setCollectionItem] = useState<CollectionCard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const { toast } = useToast();

  const loadCard = async () => {
    if (!cardId) return;
    
    try {
      const data = await cardService.getCardDetails(cardId);
      setCard(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar carta",
        description: "Não foi possível carregar os detalhes da carta.",
      });
      navigate('/search');
    } finally {
      setIsLoading(false);
    }
  };

  const checkCollection = async () => {
    if (!cardId) return;
    
    try {
      const collection = await collectionService.getCollection();
      const item = collection.find((c: any) => c.cardApiId === cardId);
      setCollectionItem(item || null);
    } catch (error) {
      console.error('Erro ao verificar coleção:', error);
    }
  };

  useEffect(() => {
    loadCard();
    checkCollection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId]);

  const handleAddToCollection = async () => {
    if (!cardId) return;
    
    setIsActionLoading(true);
    try {
      await collectionService.addCard(cardId);
      await checkCollection();
      toast({
        title: 'Carta adicionada!',
        description: 'A carta foi adicionada à sua coleção.',
      });
    } catch (error: any) {
      toast({
        title: 'Erro ao adicionar',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRemoveFromCollection = async () => {
    if (!cardId) return;
    
    setIsActionLoading(true);
    try {
      await collectionService.removeCard(cardId);
      setCollectionItem(null);
      toast({
        title: 'Carta removida',
        description: 'A carta foi removida da sua coleção.',
      });
    } catch (error: any) {
      toast({
        title: 'Erro ao remover',
        description: error.response?.data?.message || 'Tente novamente',
        variant: 'destructive',
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">Carta não encontrada</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex justify-center">
            <img 
              src={card.images.large} 
              alt={card.name}
              className="max-w-full h-auto rounded-lg shadow-2xl"
            />
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{card.name}</h1>
              <p className="text-muted-foreground text-lg">#{card.number}</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Set:</span>
                  <span className="font-semibold">{card.set.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Série:</span>
                  <span className="font-semibold">{card.set.series}</span>
                </div>
                {card.rarity && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Raridade:</span>
                    <Badge variant="secondary">{card.rarity}</Badge>
                  </div>
                )}
                {card.hp && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">HP:</span>
                    <span className="font-semibold">{card.hp}</span>
                  </div>
                )}
                {card.types && card.types.length > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Tipos:</span>
                    <div className="flex gap-1">
                      {card.types.map((type) => (
                        <Badge key={type}>{type}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {collectionItem ? (
              <Card className="border-primary">
                <CardHeader>
                  <CardTitle className="text-primary">Na Coleção</CardTitle>
                  <CardDescription>
                    Você possui {collectionItem.quantity} {collectionItem.quantity === 1 ? 'cópia' : 'cópias'} desta carta
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    onClick={handleAddToCollection} 
                    disabled={isActionLoading}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {isActionLoading ? 'Adicionando...' : 'Adicionar Mais Uma'}
                  </Button>
                  <Button 
                    onClick={handleRemoveFromCollection}
                    disabled={isActionLoading}
                    variant="destructive"
                    className="w-full"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isActionLoading ? 'Removendo...' : 'Remover da Coleção'}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Button 
                onClick={handleAddToCollection}
                disabled={isActionLoading}
                size="lg"
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                {isActionLoading ? 'Adicionando...' : 'Adicionar à Coleção'}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

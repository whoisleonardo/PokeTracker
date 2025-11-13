import { useAuth } from '@/contexts/AuthContext';
import { authStorage } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { diagnosticarToken, corrigirToken } from '@/lib/diagnostics';

export const AuthDebug = () => {
  const { user, token } = useAuth();
  const storedAccessToken = authStorage.getToken();
  const storedRefreshToken = authStorage.getRefreshToken();
  const isAuthenticated = authStorage.isAuthenticated();
  const oldToken = localStorage.getItem('token');

  // Só mostra em desenvolvimento
  if (process.env.NODE_ENV !== 'development') return null;

  const handleDiagnosticar = () => {
    diagnosticarToken();
  };

  const handleCorrigir = () => {
    const sucesso = corrigirToken();
    if (sucesso) {
      alert('✅ Token corrigido! Tente adicionar a carta novamente.');
      window.location.reload();
    } else {
      alert('❌ Não foi possível corrigir. Faça login novamente.');
    }
  };

  const handleLimpar = () => {
    if (confirm('Tem certeza que deseja limpar tudo e fazer logout?')) {
      localStorage.clear();
      window.location.href = '/auth';
    }
  };

  return (
    <Card className="fixed bottom-4 right-4 w-96 shadow-lg z-50 bg-background/95 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          🔐 Auth Debug
          {isAuthenticated ? (
            <Badge variant="default">Autenticado</Badge>
          ) : (
            <Badge variant="destructive">Não autenticado</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-2">
        <div>
          <strong>Usuário:</strong> {user?.username || 'Não logado'}
        </div>
        
        <div className="space-y-1">
          <div>
            <strong>Access Token (Context):</strong>
            {token ? (
              <Badge variant="default" className="ml-1 text-xs">✅ Presente</Badge>
            ) : (
              <Badge variant="destructive" className="ml-1 text-xs">❌ Ausente</Badge>
            )}
          </div>
          <div className="text-[10px] text-muted-foreground pl-2">
            {token ? `${token.substring(0, 30)}...` : 'Nenhum'}
          </div>
        </div>

        <div className="space-y-1">
          <div>
            <strong>Access Token (Storage):</strong>
            {storedAccessToken ? (
              <Badge variant="default" className="ml-1 text-xs">✅ Presente</Badge>
            ) : (
              <Badge variant="destructive" className="ml-1 text-xs">❌ Ausente</Badge>
            )}
          </div>
          <div className="text-[10px] text-muted-foreground pl-2">
            {storedAccessToken ? `${storedAccessToken.substring(0, 30)}...` : 'Nenhum'}
          </div>
        </div>

        {oldToken && (
          <div className="space-y-1">
            <div>
              <strong>Token Antigo (migrar):</strong>
              <Badge variant="outline" className="ml-1 text-xs">⚠️ Encontrado</Badge>
            </div>
            <div className="text-[10px] text-muted-foreground pl-2">
              {oldToken.substring(0, 30)}...
            </div>
          </div>
        )}

        <div className="space-y-1">
          <div>
            <strong>Refresh Token:</strong>
            {storedRefreshToken ? (
              <Badge variant="default" className="ml-1 text-xs">✅ Presente</Badge>
            ) : (
              <Badge variant="secondary" className="ml-1 text-xs">N/A</Badge>
            )}
          </div>
        </div>

        <div className="pt-2">
          <strong>Sincronização:</strong>
          {token && storedAccessToken && token === storedAccessToken ? (
            <Badge variant="default" className="ml-1 text-xs">✅ OK</Badge>
          ) : (
            <Badge variant="destructive" className="ml-1 text-xs">⚠️ Dessincronizado</Badge>
          )}
        </div>

        <div className="pt-3 space-y-2">
          <Button 
            onClick={handleDiagnosticar} 
            size="sm" 
            variant="outline" 
            className="w-full text-xs"
          >
            🔍 Diagnosticar (console)
          </Button>
          
          {(!storedAccessToken || !token) && (
            <Button 
              onClick={handleCorrigir} 
              size="sm" 
              variant="default" 
              className="w-full text-xs"
            >
              🔧 Tentar Corrigir
            </Button>
          )}
          
          <Button 
            onClick={handleLimpar} 
            size="sm" 
            variant="destructive" 
            className="w-full text-xs"
          >
            🗑️ Limpar Tudo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authStorage } from '@/lib/auth';
import { api } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function TokenDebug() {
  const { token, user } = useAuth();
  const [localStorageToken, setLocalStorageToken] = useState<string | null>(null);
  const [axiosHeader, setAxiosHeader] = useState<string | undefined>(undefined);

  const refreshData = () => {
    setLocalStorageToken(authStorage.getToken());
    setAxiosHeader(api.defaults.headers.common['Authorization'] as string);
  };

  useEffect(() => {
    refreshData();
    // Atualizar a cada 1 segundo
    const interval = setInterval(refreshData, 1000);
    return () => clearInterval(interval);
  }, [token]);

  const testRequest = async () => {
    try {
      console.log('🧪 Testando requisição autenticada...');
      const response = await api.get('/api/me/collection');
      console.log('✅ Requisição bem-sucedida:', response.data);
      alert('Requisição bem-sucedida! Verifique o console.');
    } catch (error: any) {
      console.error('❌ Erro na requisição:', error);
      alert(`Erro: ${error.response?.status || 'Sem resposta'} - ${error.response?.data?.message || error.message}`);
    }
  };

  const clearAndReload = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <Card className="fixed bottom-4 right-4 w-96 max-h-[80vh] overflow-auto z-50 shadow-lg">
      <CardHeader>
        <CardTitle className="text-sm">🔍 Debug de Autenticação</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        <div>
          <strong>👤 Usuário (Context):</strong>
          <pre className="bg-muted p-2 rounded mt-1 overflow-x-auto">
            {user ? JSON.stringify(user, null, 2) : 'null'}
          </pre>
        </div>

        <div>
          <strong>🎫 Token (Context):</strong>
          <pre className="bg-muted p-2 rounded mt-1 overflow-x-auto break-all">
            {token ? token.substring(0, 50) + '...' : 'null'}
          </pre>
        </div>

        <div>
          <strong>💾 Token (localStorage):</strong>
          <pre className="bg-muted p-2 rounded mt-1 overflow-x-auto break-all">
            {localStorageToken ? localStorageToken.substring(0, 50) + '...' : 'null'}
          </pre>
        </div>

        <div>
          <strong>⚙️ Axios Header:</strong>
          <pre className="bg-muted p-2 rounded mt-1 overflow-x-auto break-all">
            {axiosHeader || 'undefined'}
          </pre>
        </div>

        <div>
          <strong>📊 Status:</strong>
          <div className="space-y-1 mt-1">
            <div className={`p-2 rounded ${token && localStorageToken && axiosHeader ? 'bg-green-500/20 text-green-700 dark:text-green-300' : 'bg-red-500/20 text-red-700 dark:text-red-300'}`}>
              {token && localStorageToken && axiosHeader ? '✅ Tudo configurado' : '❌ Configuração incompleta'}
            </div>
            <div className="text-[10px] space-y-0.5 mt-2">
              <div>{token ? '✅' : '❌'} Token no Context</div>
              <div>{localStorageToken ? '✅' : '❌'} Token no localStorage</div>
              <div>{axiosHeader ? '✅' : '❌'} Header no Axios</div>
              <div>{token === localStorageToken ? '✅' : '❌'} Context == localStorage</div>
              <div>{axiosHeader === `Bearer ${token}` ? '✅' : '❌'} Axios == Context</div>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t">
          <Button onClick={testRequest} size="sm" className="w-full" variant="outline">
            🧪 Testar Requisição
          </Button>
          <Button onClick={refreshData} size="sm" className="w-full" variant="outline">
            🔄 Atualizar
          </Button>
          <Button onClick={clearAndReload} size="sm" className="w-full" variant="destructive">
            🗑️ Limpar e Recarregar
          </Button>
        </div>

        <div className="pt-2 border-t text-[10px] text-muted-foreground">
          <strong>localStorage Keys:</strong>
          <pre className="bg-muted p-2 rounded mt-1 overflow-x-auto">
            {JSON.stringify(Object.keys(localStorage), null, 2)}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}

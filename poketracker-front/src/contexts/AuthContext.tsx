import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { authStorage } from '@/lib/auth';

interface User {
  id: number;
  username: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    console.log('🔄 AuthProvider: Inicializando...');
    
    const storedToken = authStorage.getToken();
    const storedUser = authStorage.getUser();
    
    console.log('🔍 Verificando localStorage:', {
      hasToken: !!storedToken,
      hasUser: !!storedUser,
      tokenPreview: storedToken ? storedToken.substring(0, 20) + '...' : null,
      user: storedUser,
    });
    
    if (storedToken && storedUser) {
      console.log('✅ Token e usuário encontrados, restaurando sessão...');
      setToken(storedToken);
      setUser(storedUser);
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      
      console.log('✅ Sessão restaurada:', {
        token: storedToken.substring(0, 20) + '...',
        user: storedUser,
        axiosHeader: api.defaults.headers.common['Authorization'],
      });
    } else {
      console.log('ℹ️ Nenhuma sessão anterior encontrada');
    }
    
    setIsLoading(false);
    console.log('✅ AuthProvider inicializado');
  }, []);

  const login = async (username: string, password: string) => {
    try {
      console.log('🔐 [AuthContext] Enviando requisição de login...', { username });
      
      const response = await api.post('/api/auth/login', { username, password });
      
      console.log('📦 [AuthContext] Resposta do backend:', response.data);
      console.log('📦 [AuthContext] Status da resposta:', response.status);
      console.log('📦 [AuthContext] Headers da resposta:', response.headers);
      
      // O backend pode retornar diferentes formatos:
      // { jwt, refreshToken } - formato Java/Spring Boot
      // { token, refreshToken } - formato padrão
      // { accessToken, refreshToken } - formato alternativo
      const accessToken = response.data.jwt || response.data.token || response.data.accessToken;
      const refreshToken = response.data.refreshToken;
      
      if (!accessToken) {
        console.error('❌ [AuthContext] Backend não retornou token!', {
          responseData: response.data,
          hasToken: !!response.data.token,
          hasAccessToken: !!response.data.accessToken,
        });
        throw new Error('Backend não retornou um token válido');
      }
      
      console.log('✅ [AuthContext] Tokens recebidos:', {
        accessTokenPreview: accessToken.substring(0, 20) + '...',
        accessTokenLength: accessToken.length,
        hasRefreshToken: !!refreshToken,
        refreshTokenPreview: refreshToken ? refreshToken.substring(0, 20) + '...' : 'N/A',
      });
      
      // PRIMEIRO: Atualizar o estado do React
      setToken(accessToken);
      
      // SEGUNDO: Salvar no localStorage ANTES de configurar o axios
      authStorage.setToken(accessToken);
      console.log('💾 Access token salvo no localStorage');
      
      // Salvar refresh token apenas se existir
      if (refreshToken) {
        authStorage.setRefreshToken(refreshToken);
        console.log('💾 Refresh token salvo no localStorage');
      } else {
        console.warn('⚠️ Backend não retornou refresh token');
      }
      
      // TERCEIRO: Configurar o token no axios defaults
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      console.log('✅ Token configurado no axios defaults');
      
      // Verificar se foi realmente salvo e configurado
      const savedToken = authStorage.getToken();
      const configuredToken = api.defaults.headers.common['Authorization'];
      console.log('🔍 Verificação final:', {
        tokenSalvoNoLocalStorage: savedToken === accessToken ? '✅' : '❌',
        tokenConfiguradoNoAxios: configuredToken === `Bearer ${accessToken}` ? '✅' : '❌',
        localStorage_accessToken: localStorage.getItem('accessToken')?.substring(0, 20) + '...',
      });
      
      // Criar objeto de usuário temporário
      const userData = { id: 0, username };
      
      setUser(userData);
      authStorage.setUser(userData);
      
      toast({
        title: 'Login realizado!',
        description: `Bem-vindo, ${username}!`,
      });
      
      // Retornar sucesso - NÃO lançar erro
      return;
    } catch (error: any) {
      console.error('❌ Erro de login:', error);
      
      let errorMessage = 'Verifique suas credenciais';
      
      if (error.response) {
        console.error('Dados do erro:', error.response.data);
        console.error('Status do erro:', error.response.status);
        
        if (error.response.status === 401) {
          errorMessage = 'Usuário ou senha incorretos';
        } else if (error.response.status === 404) {
          errorMessage = 'Usuário não encontrado';
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.status === 500) {
          errorMessage = 'Erro no servidor. Tente novamente mais tarde.';
        }
      } else if (error.request) {
        errorMessage = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Erro ao fazer login',
        description: errorMessage,
        variant: 'destructive',
      });
      
      // Re-lançar o erro para que o componente saiba que falhou
      throw error;
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      await api.post('/api/auth/register', { username, email, password });
      
      toast({
        title: 'Cadastro realizado!',
        description: 'Agora você pode fazer login.',
      });
    } catch (error: any) {
      console.error('Erro completo de registro:', error);
      
      let errorMessage = 'Tente novamente';
      
      if (error.response) {
        // O servidor respondeu com um código de status fora do intervalo 2xx
        console.error('Dados do erro:', error.response.data);
        console.error('Status do erro:', error.response.status);
        console.error('Headers do erro:', error.response.headers);
        
        if (error.response.status === 403) {
          errorMessage = 'Acesso negado. Verifique se o CORS está configurado no backend ou se a rota está permitida.';
        } else if (error.response.status === 409 || error.response.data?.message?.includes('já existe')) {
          errorMessage = 'Este usuário já está cadastrado';
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.status === 400) {
          errorMessage = 'Dados inválidos. Verifique o usuário e senha.';
        } else if (error.response.status === 500) {
          errorMessage = 'Erro no servidor. Tente novamente mais tarde.';
        }
      } else if (error.request) {
        // A requisição foi feita mas não houve resposta
        console.error('Sem resposta do servidor:', error.request);
        errorMessage = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
      } else {
        // Algo aconteceu na configuração da requisição
        console.error('Erro na requisição:', error.message);
        errorMessage = error.message;
      }
      
      toast({
        title: 'Erro ao cadastrar',
        description: errorMessage,
        variant: 'destructive',
      });
      throw error;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    authStorage.clear();
    delete api.defaults.headers.common['Authorization'];
    
    toast({
      title: 'Logout realizado',
      description: 'Até logo!',
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

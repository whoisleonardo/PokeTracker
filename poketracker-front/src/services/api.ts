import axios from 'axios';
import { authStorage } from '@/lib/auth';

// Diagnóstico automático em desenvolvimento
if (process.env.NODE_ENV === 'development') {
  import('@/lib/diagnostics').then(({ diagnosticarToken }) => {
    console.log('🔍 Sistema de diagnóstico de token carregado');
    console.log('💡 Execute diagnosticarToken() no console para verificar o estado');
  });
}

export const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Variável para controlar se está fazendo refresh
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Interceptor para incluir o token em todas as requisições
api.interceptors.request.use(
  (config) => {
    // SEMPRE pega o token do localStorage, não confia no default
    const token = authStorage.getToken();
    
    const isAuthRoute = config.url?.includes('/auth/login') || config.url?.includes('/auth/register');
    
    if (!token && !isAuthRoute) {
      console.warn('⚠️ AVISO: Nenhum token encontrado no localStorage!');
      console.log('🔍 Debug localStorage:', {
        accessToken: localStorage.getItem('accessToken'),
        token: localStorage.getItem('token'),
        allKeys: Object.keys(localStorage),
      });
    }
    
    // Se existir token, adiciona no header (sobrescreve qualquer valor anterior)
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`🔵 ${config.method?.toUpperCase()} ${config.url}`, {
        hasData: !!config.data,
        tokenPreview: token.substring(0, 20) + '...',
        authHeader: '✅ Incluído',
      });
    } else if (!isAuthRoute) {
      console.error(`⚠️ ${config.method?.toUpperCase()} ${config.url}`, {
        hasData: !!config.data,
        status: 'SEM TOKEN',
        willFail: !isAuthRoute,
      });
    } else {
      console.log(`🔓 ${config.method?.toUpperCase()} ${config.url}`, {
        status: 'Rota pública (login/register)',
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Erro na configuração da requisição:', error);
    return Promise.reject(error);
  }
);

// Interceptor de resposta para tratar erros e refresh token
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error(`❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    // Se retornar 401 e não for a rota de login ou refresh
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh-token')
    ) {
      if (isRefreshing) {
        // Se já está fazendo refresh, adiciona na fila
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = authStorage.getRefreshToken();

      if (!refreshToken) {
        console.warn('⚠️ Refresh token não encontrado. Fazendo logout...');
        handleLogout();
        return Promise.reject(error);
      }

      try {
        console.log('🔄 Tentando refresh do token...');
        
        const response = await axios.post(
          'http://localhost:8080/api/auth/refresh-token',
          { refreshToken }
        );

        const { token: newAccessToken } = response.data;
        
        console.log('✅ Token renovado com sucesso!');
        
        // Salva o novo access token
        authStorage.setToken(newAccessToken);
        
        // Atualiza o header da requisição original
        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        // Processa a fila de requisições que estavam aguardando
        processQueue(null, newAccessToken);
        
        isRefreshing = false;
        
        // Retenta a requisição original
        return api(originalRequest);
      } catch (refreshError) {
        console.error('❌ Erro ao fazer refresh do token:', refreshError);
        processQueue(refreshError, null);
        isRefreshing = false;
        
        // Se o refresh falhar, faz logout
        handleLogout();
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Função auxiliar para fazer logout
const handleLogout = () => {
  console.warn('🚪 Fazendo logout automático...');
  authStorage.clear();
  delete api.defaults.headers.common['Authorization'];
  
  // Redireciona para a página de login se não estiver lá
  if (!window.location.pathname.includes('/auth')) {
    window.location.href = '/auth';
  }
};

export interface PokemonCard {
  id: string;
  name: string;
  images: {
    small: string;
    large: string;
  };
  set: {
    name: string;
    series: string;
  };
  number: string;
  rarity?: string;
  types?: string[];
  hp?: string;
}

export interface SearchCardResult {
  id: string;
  name: string;
  image: string;
}

export interface CollectionCard {
  id: number;
  cardApiId: string;
  quantity: number;
  addedAt: string;
  price?: number;
  card?: PokemonCard;
}

// Função standalone para buscar carta
export async function buscarCarta(nome: string) {
  try {
    const response = await axios.get("http://localhost:8080/api/cards/search", {
      params: { name: nome } // enviar cru, sem encode manual
    });
    console.log(response.data);
    return response.data;
  } catch (err) {
    console.error(err);
  }
}

export const cardService = {
  searchCardsByName: async (name: string): Promise<SearchCardResult[]> => {
    const response = await api.get(`/api/cards/search`, {
      params: { name }
    });
    return response.data;
  },
  
  // Manter métodos antigos para compatibilidade
  getCardByCode: async (cardCode: string): Promise<PokemonCard> => {
    const response = await api.get(`/api/cards/code/${cardCode}`);
    return response.data;
  },
  
  getCardDetails: async (cardApiId: string): Promise<PokemonCard> => {
    try {
      // Tentar primeiro a API do backend
      const response = await api.get(`/api/cards/code/${cardApiId}`);
      return response.data;
    } catch (error: any) {
      // Se der 403 ou erro, usar API pública do Pokemon TCG diretamente
      console.warn(`⚠️ Erro ao buscar carta ${cardApiId} no backend, usando API pública...`);
      const response = await axios.get(`https://api.pokemontcg.io/v2/cards/${cardApiId}`, {
        headers: {
          'X-Api-Key': process.env.REACT_APP_POKEMON_TCG_API_KEY || ''
        }
      });
      return response.data.data;
    }
  },
};

export const collectionService = {
  /**
   * Busca a coleção do usuário autenticado
   * O token JWT é incluído automaticamente pelo interceptor
   */
  getCollection: async (): Promise<CollectionCard[]> => {
    try {
      const response = await api.get('/api/me/collection');
      return response.data;
    } catch (error: any) {
      console.error('❌ Erro ao buscar coleção:', error);
      throw error;
    }
  },

  /**
   * Adiciona uma carta à coleção
   * @param cardApiId ID da carta na API
   * @param quantity Quantidade (padrão: 1)
   * @param price Preço opcional
   */
  addCard: async (cardApiId: string, quantity: number = 1, price?: number): Promise<void> => {
    try {
      // VERIFICAÇÃO CRÍTICA: Garantir que tem token antes de enviar
      const token = authStorage.getToken();
      
      if (!token) {
        console.error('❌ ERRO CRÍTICO: Tentando adicionar carta sem token!');
        console.log('🔍 Estado do storage:');
        console.log('  - accessToken:', localStorage.getItem('accessToken'));
        console.log('  - token:', localStorage.getItem('token'));
        throw new Error('Você precisa estar logado para adicionar cartas. Token não encontrado.');
      }
      
      console.log('✅ Token encontrado:', token.substring(0, 20) + '...');
      
      const payload = { cardApiId, quantity, price };
      
      console.log('📤 Adicionando carta à coleção:', payload);
      console.log('🔑 Usando token:', `Bearer ${token.substring(0, 30)}...`);
      
      await api.post('/api/me/collection', payload);
      
      console.log('✅ Carta adicionada com sucesso!');
    } catch (error: any) {
      console.error('❌ Erro ao adicionar carta:', error);
      
      // Tratamento específico de erros
      if (error.response?.status === 401) {
        console.error('❌ Token inválido ou expirado');
        throw new Error('Sessão expirada. Faça login novamente.');
      } else if (error.response?.status === 400) {
        throw new Error(error.response.data?.message || 'Dados inválidos.');
      } else if (error.response?.status === 409) {
        throw new Error('Esta carta já está na sua coleção.');
      } else if (error.message) {
        throw error; // Propaga erro customizado (ex: "Token não encontrado")
      } else {
        throw new Error('Erro ao adicionar carta. Tente novamente.');
      }
    }
  },

  /**
   * Remove uma carta da coleção
   * @param cardApiId ID da carta na API
   */
  removeCard: async (cardApiId: string): Promise<void> => {
    try {
      console.log('🗑️ Removendo carta da coleção:', cardApiId);
      
      await api.delete(`/api/me/collection/${cardApiId}`);
      
      console.log('✅ Carta removida com sucesso!');
    } catch (error: any) {
      console.error('❌ Erro ao remover carta:', error);
      
      if (error.response?.status === 401) {
        throw new Error('Você precisa estar logado.');
      } else if (error.response?.status === 404) {
        throw new Error('Carta não encontrada na coleção.');
      } else {
        throw new Error('Erro ao remover carta. Tente novamente.');
      }
    }
  },
};

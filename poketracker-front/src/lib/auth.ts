// Funções auxiliares para gerenciar autenticação

export const TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';
export const USER_KEY = 'user';

export const authStorage = {
  // Salvar access token
  setToken: (token: string) => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  // Pegar access token
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Remover access token
  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
  },

  // Salvar refresh token
  setRefreshToken: (token: string) => {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  // Pegar refresh token
  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  // Remover refresh token
  removeRefreshToken: () => {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  // Salvar usuário
  setUser: (user: any) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  // Pegar usuário
  getUser: () => {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  // Remover usuário
  removeUser: () => {
    localStorage.removeItem(USER_KEY);
  },

  // Limpar tudo (logout completo)
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Limpar credenciais salvas (manter conectado)
  clearSavedCredentials: () => {
    localStorage.removeItem('savedUsername');
    localStorage.removeItem('savedPassword');
    localStorage.removeItem('rememberMe');
  },

  // Verificar se está autenticado
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(TOKEN_KEY);
  },
};

// Header de autorização formatado
export const getAuthHeader = (): { Authorization: string } | {} => {
  const token = authStorage.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};


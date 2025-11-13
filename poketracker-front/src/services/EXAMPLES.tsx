/**
 * 🎯 GUIA DE USO - Sistema de Autenticação com JWT e Refresh Token
 * 
 * Este arquivo contém exemplos práticos de como usar o sistema de autenticação
 */

import { apiGet, apiPost, apiDelete } from '@/services/apiRequest';
import { collectionService } from '@/services/api';
import { authStorage } from '@/lib/auth';

// ============================================================================
// 1. LOGIN - Armazenamento de Tokens
// ============================================================================

export async function exemploLogin(username: string, password: string, rememberMe: boolean) {
  try {
    // Faz a requisição de login
    const response = await apiPost<{ token: string; refreshToken: string }>(
      '/api/auth/login',
      { username, password }
    );

    const { token: accessToken, refreshToken } = response;

    console.log('✅ Login realizado com sucesso!');

    // Sempre salva o access token
    authStorage.setToken(accessToken);

    // Salva o refresh token apenas se "manter conectado" estiver marcado
    if (rememberMe && refreshToken) {
      authStorage.setRefreshToken(refreshToken);
      console.log('💾 Refresh token salvo - usuário será mantido conectado');
    } else {
      console.log('⏳ Refresh token não salvo - sessão expirará com o access token');
    }

    // Salva informações do usuário
    authStorage.setUser({ username });

    return { success: true };
  } catch (error: any) {
    console.error('❌ Erro no login:', error);
    
    if (error.response?.status === 401) {
      throw new Error('Usuário ou senha incorretos');
    } else if (error.response?.status === 404) {
      throw new Error('Usuário não encontrado');
    } else {
      throw new Error('Erro ao fazer login. Tente novamente.');
    }
  }
}

// ============================================================================
// 2. REQUISIÇÕES AUTENTICADAS - JWT Automático
// ============================================================================

// Exemplo 1: Adicionar carta à coleção (forma recomendada - usando service)
export async function exemploAdicionarCarta() {
  try {
    // O JWT é incluído automaticamente pelo interceptor!
    // Não precisa passar Bearer manualmente
    await collectionService.addCard('xy1-1', 1, 10.50);
    
    console.log('✅ Carta adicionada!');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Erro:', error.message);
    throw error;
  }
}

// Exemplo 2: Adicionar carta usando apiPost diretamente
export async function exemploAdicionarCartaDireto() {
  try {
    await apiPost('/api/me/collection', {
      cardApiId: 'xy1-1',
      quantity: 1,
      price: 10.50
    });
    
    console.log('✅ Carta adicionada!');
  } catch (error: any) {
    console.error('❌ Erro:', error);
    throw error;
  }
}

// Exemplo 3: Buscar coleção
export async function exemploBuscarColecao() {
  try {
    const collection = await apiGet('/api/me/collection');
    
    console.log('✅ Coleção carregada:', collection);
    return collection;
  } catch (error: any) {
    console.error('❌ Erro ao buscar coleção:', error);
    throw error;
  }
}

// Exemplo 4: Remover carta da coleção
export async function exemploRemoverCarta(cardApiId: string) {
  try {
    await apiDelete(`/api/me/collection/${cardApiId}`);
    
    console.log('✅ Carta removida!');
  } catch (error: any) {
    console.error('❌ Erro ao remover carta:', error);
    throw error;
  }
}

// ============================================================================
// 3. REFRESH TOKEN AUTOMÁTICO
// ============================================================================

/**
 * O refresh é 100% automático!
 * 
 * Fluxo:
 * 1. Você faz uma requisição (ex: adicionar carta)
 * 2. Se o JWT estiver expirado, retorna 401
 * 3. O interceptor detecta o 401
 * 4. Busca o refresh token do localStorage
 * 5. Chama POST /api/auth/refresh-token
 * 6. Recebe um novo JWT
 * 7. Salva o novo JWT
 * 8. Retenta a requisição original automaticamente
 * 9. Você nem percebe que houve um refresh!
 * 
 * Se o refresh token também estiver inválido:
 * - Faz logout automático
 * - Limpa todos os tokens
 * - Redireciona para /auth
 */

// Você não precisa fazer NADA! Apenas use as funções normalmente:
export async function exemploComRefreshAutomatico() {
  try {
    // Se o JWT expirou, o refresh acontece automaticamente
    // e essa requisição será bem-sucedida!
    const collection = await collectionService.getCollection();
    
    console.log('✅ Deu certo! (pode ter feito refresh automaticamente)');
    return collection;
  } catch (error) {
    // Só cai aqui se TUDO falhar (refresh token inválido, etc)
    console.error('❌ Erro fatal:', error);
    throw error;
  }
}

// ============================================================================
// 4. TRATAMENTO DE ERROS - Uso em Componentes React
// ============================================================================

export function ExemploComponenteReact() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleAddCard = async (cardId: string, quantity: number, price?: number) => {
    setIsLoading(true);
    setError(null);

    try {
      await collectionService.addCard(cardId, quantity, price);
      
      // Sucesso!
      alert('Carta adicionada com sucesso!');
    } catch (error: any) {
      // Tratamento de erro
      const errorMessage = error.message || 'Erro desconhecido';
      setError(errorMessage);
      
      console.error('❌ Erro ao adicionar carta:', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button 
        onClick={() => handleAddCard('xy1-1', 1, 10.50)}
        disabled={isLoading}
      >
        {isLoading ? 'Adicionando...' : 'Adicionar Carta'}
      </button>
      
      {error && (
        <div style={{ color: 'red' }}>
          ❌ {error}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. VERIFICAR SE ESTÁ AUTENTICADO
// ============================================================================

export function exemploVerificarAuth() {
  const isAuthenticated = authStorage.isAuthenticated();
  
  if (!isAuthenticated) {
    console.log('⚠️ Usuário não está logado!');
    // Redirecionar para login
    window.location.href = '/auth';
    return;
  }
  
  console.log('✅ Usuário está autenticado!');
  // Continuar...
}

// ============================================================================
// 6. LOGOUT
// ============================================================================

export function exemploLogout() {
  // Limpa tudo: access token, refresh token, user
  authStorage.clear();
  
  console.log('🚪 Logout realizado!');
  
  // Redireciona para login
  window.location.href = '/auth';
}

/**
 * ============================================================================
 * RESUMO - O QUE VOCÊ PRECISA SABER
 * ============================================================================
 * 
 * ✅ FAÇA:
 * 1. Use collectionService.addCard() ou apiPost()
 * 2. O JWT é incluído AUTOMATICAMENTE
 * 3. O refresh é feito AUTOMATICAMENTE se necessário
 * 4. Apenas trate os erros com try/catch
 * 
 * ❌ NÃO FAÇA:
 * 1. NÃO adicione Bearer manualmente
 * 2. NÃO se preocupe com refresh token
 * 3. NÃO verifique se o token expirou
 * 
 * O sistema cuida de TUDO automaticamente! 🚀
 */

import * as React from 'react';

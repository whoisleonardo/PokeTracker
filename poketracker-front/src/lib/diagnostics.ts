/**
 * 🔍 DIAGNÓSTICO DE TOKEN
 * 
 * Execute esta função no console para verificar o estado do token
 */

export function diagnosticarToken() {
  console.log('═══════════════════════════════════════════');
  console.log('🔍 DIAGNÓSTICO DE TOKEN');
  console.log('═══════════════════════════════════════════');
  
  // 1. Verificar localStorage
  console.log('\n1️⃣ STORAGE:');
  const accessToken = localStorage.getItem('accessToken');
  const oldToken = localStorage.getItem('token');
  const refreshToken = localStorage.getItem('refreshToken');
  const user = localStorage.getItem('user');
  
  console.log('  accessToken:', accessToken ? `${accessToken.substring(0, 30)}...` : '❌ VAZIO');
  console.log('  token (antigo):', oldToken ? `${oldToken.substring(0, 30)}...` : '❌ VAZIO');
  console.log('  refreshToken:', refreshToken ? `${refreshToken.substring(0, 30)}...` : '❌ VAZIO');
  console.log('  user:', user || '❌ VAZIO');
  
  // 2. Verificar axios defaults
  console.log('\n2️⃣ AXIOS DEFAULTS:');
  const axiosToken = (window as any).api?.defaults?.headers?.common?.Authorization;
  console.log('  Authorization header:', axiosToken || '❌ NÃO CONFIGURADO');
  
  // 3. Verificar authStorage
  console.log('\n3️⃣ AUTH STORAGE:');
  try {
    const { authStorage } = require('@/lib/auth');
    const storedToken = authStorage.getToken();
    const isAuth = authStorage.isAuthenticated();
    
    console.log('  authStorage.getToken():', storedToken ? `${storedToken.substring(0, 30)}...` : '❌ VAZIO');
    console.log('  authStorage.isAuthenticated():', isAuth ? '✅ TRUE' : '❌ FALSE');
  } catch (error) {
    console.error('  ❌ Erro ao verificar authStorage:', error);
  }
  
  // 4. Recomendações
  console.log('\n4️⃣ DIAGNÓSTICO:');
  
  if (!accessToken && !oldToken) {
    console.error('  ❌ PROBLEMA: Nenhum token encontrado!');
    console.log('  💡 SOLUÇÃO: Faça login novamente');
  } else if (accessToken) {
    console.log('  ✅ Token encontrado no localStorage');
    
    if (!axiosToken) {
      console.error('  ❌ PROBLEMA: Token NÃO está configurado no axios!');
      console.log('  💡 SOLUÇÃO: O interceptor deve configurar automaticamente');
    } else {
      console.log('  ✅ Token configurado no axios');
    }
  } else if (oldToken && !accessToken) {
    console.warn('  ⚠️ AVISO: Usando token antigo (chave "token" em vez de "accessToken")');
    console.log('  💡 SOLUÇÃO: Migrar para nova estrutura ou fazer login novamente');
  }
  
  console.log('\n═══════════════════════════════════════════');
  console.log('📝 PRÓXIMOS PASSOS:');
  console.log('1. Se não tem token: Faça login');
  console.log('2. Se tem token mas não funciona: Limpe storage e faça login');
  console.log('3. Execute: localStorage.clear() e tente novamente');
  console.log('═══════════════════════════════════════════\n');
  
  return {
    accessToken: !!accessToken,
    oldToken: !!oldToken,
    refreshToken: !!refreshToken,
    axiosConfigured: !!axiosToken,
    recommendation: !accessToken ? 'LOGIN_REQUIRED' : !axiosToken ? 'AXIOS_NOT_CONFIGURED' : 'OK'
  };
}

// Tornar disponível no console
if (typeof window !== 'undefined') {
  (window as any).diagnosticarToken = diagnosticarToken;
  console.log('💡 Para diagnosticar token, execute: diagnosticarToken()');
}

/**
 * Função para corrigir automaticamente problemas comuns
 */
export function corrigirToken(): boolean {
  console.log('🔧 Tentando corrigir configuração de token...\n');
  
  const accessToken = localStorage.getItem('accessToken');
  const oldToken = localStorage.getItem('token');
  
  if (accessToken) {
    console.log('✅ Token encontrado, configurando no axios...');
    
    try {
      const { api } = require('@/services/api');
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      console.log('✅ Token configurado com sucesso!');
      console.log('🔍 Valor:', `Bearer ${accessToken.substring(0, 30)}...`);
      return true;
    } catch (error) {
      console.error('❌ Erro ao configurar:', error);
      return false;
    }
  } else if (oldToken) {
    console.log('⚠️ Migrando token antigo...');
    localStorage.setItem('accessToken', oldToken);
    return corrigirToken(); // Tenta novamente
  } else {
    console.error('❌ Nenhum token encontrado para corrigir');
    console.log('💡 Faça login primeiro');
    return false;
  }
}

if (typeof window !== 'undefined') {
  (window as any).corrigirToken = corrigirToken;
  console.log('💡 Para corrigir token, execute: corrigirToken()');
}

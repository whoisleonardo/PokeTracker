import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

export default function Auth() {
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [registerData, setRegisterData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // Renomeado para evitar conflito
  const { login, register, user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Carregar credenciais salvas ao montar o componente
  useEffect(() => {
    const savedUsername = localStorage.getItem('savedUsername');
    const savedPassword = localStorage.getItem('savedPassword');
    const wasRemembered = localStorage.getItem('rememberMe') === 'true';

    console.log('🔍 [Auth.tsx] Verificando credenciais salvas...', {
      hasUsername: !!savedUsername,
      hasPassword: !!savedPassword,
      wasRemembered,
    });

    if (wasRemembered && savedUsername && savedPassword) {
      console.log('✅ [Auth.tsx] Credenciais encontradas! Preenchendo formulário...');
      setLoginData({ username: savedUsername, password: savedPassword });
      setRememberMe(true);
    } else {
      console.log('ℹ️ [Auth.tsx] Nenhuma credencial salva encontrada.');
    }
  }, []);

  // Redirecionar se já estiver autenticado
  useEffect(() => {
    if (user && !authLoading) {
      console.log('🔄 [Auth.tsx] Usuário já autenticado, redirecionando...');
      navigate('/dashboard', { replace: true });
    }
  }, [user, authLoading, navigate]);

  // Mostrar loading enquanto verifica autenticação
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⚡</div>
          <div className="text-lg">Carregando...</div>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica
    if (!loginData.username || !loginData.password) {
      console.error('❌ [Auth.tsx] Campos vazios!', { 
        username: loginData.username, 
        password: !!loginData.password 
      });
      toast({
        title: 'Campos obrigatórios',
        description: 'Por favor, preencha usuário e senha.',
        variant: 'destructive',
      });
      return;
    }
    
    console.log('🔐 [Auth.tsx] Tentando fazer login...', {
      username: loginData.username,
      passwordLength: loginData.password.length,
      rememberMe,
    });
    
    setIsSubmitting(true);
    try {
      console.log('📞 [Auth.tsx] Chamando função login do AuthContext...');
      await login(loginData.username, loginData.password);
      
      console.log('✅ [Auth.tsx] Login bem-sucedido! Processando pós-login...');
      
      // Salvar ou remover credenciais baseado na opção "Manter conectado"
      if (rememberMe) {
        console.log('💾 [Auth.tsx] Salvando credenciais no localStorage...');
        localStorage.setItem('savedUsername', loginData.username);
        localStorage.setItem('savedPassword', loginData.password);
        localStorage.setItem('rememberMe', 'true');
        console.log('✅ [Auth.tsx] Credenciais salvas:', {
          savedUsername: localStorage.getItem('savedUsername'),
          hasPassword: !!localStorage.getItem('savedPassword'),
          rememberMe: localStorage.getItem('rememberMe'),
        });
      } else {
        console.log('🗑️ [Auth.tsx] Removendo credenciais salvas...');
        localStorage.removeItem('savedUsername');
        localStorage.removeItem('savedPassword');
        localStorage.removeItem('rememberMe');
      }
      
      console.log('🚀 [Auth.tsx] Navegando para /dashboard...');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('❌ [Auth.tsx] Erro capturado no handleLogin:', error);
      console.error('❌ [Auth.tsx] Detalhes do erro:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      // O toast já é mostrado no AuthContext, não precisa duplicar
    } finally {
      setIsSubmitting(false);
      console.log('🏁 [Auth.tsx] handleLogin finalizado');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (registerData.password !== registerData.confirmPassword) {
      toast({
        title: 'Senhas não coincidem',
        description: 'Por favor, verifique se as senhas são iguais.',
        variant: 'destructive',
      });
      return;
    }

    if (registerData.password.length < 6) {
      toast({
        title: 'Senha muito curta',
        description: 'A senha deve ter pelo menos 6 caracteres.',
        variant: 'destructive',
      });
      return;
    }

    if (registerData.username.length < 3) {
      toast({
        title: 'Usuário muito curto',
        description: 'O usuário deve ter pelo menos 3 caracteres.',
        variant: 'destructive',
      });
      return;
    }

    if (!registerData.email || !registerData.email.includes('@')) {
      toast({
        title: 'Email inválido',
        description: 'Por favor, insira um email válido.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await register(registerData.username, registerData.email, registerData.password);
      setRegisterData({ username: '', email: '', password: '', confirmPassword: '' });
      // Após registro bem-sucedido, aguardar um pouco e trocar para aba de login
      setTimeout(() => {
        const loginTab = document.querySelector('[value="login"]') as HTMLElement;
        loginTab?.click();
      }, 1500);
    } catch (error: any) {
      console.error('Register error:', error);
      // O erro já é tratado no AuthContext, mas vamos logar aqui para debug
      if (error.response) {
        console.error('Resposta do servidor:', error.response.data);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl font-bold text-primary mb-2">PokéTracker</div>
          <CardTitle>Bem-vindo!</CardTitle>
          <CardDescription>
            Gerencie sua coleção de cartas Pokémon TCG
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Cadastro</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username">Usuário</Label>
                  <Input
                    id="login-username"
                    type="text"
                    placeholder="Digite seu usuário"
                    value={loginData.username}
                    onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Digite sua senha"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(!!checked)}
                  />
                  <Label
                    htmlFor="remember-me"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Manter conectado (salvar usuário e senha)
                  </Label>
                </div>

                {rememberMe && (
                  <div className="text-xs text-muted-foreground bg-yellow-500/10 border border-yellow-500/20 rounded p-2">
                    ⚠️ <strong>Atenção:</strong> Suas credenciais serão salvas localmente neste dispositivo. 
                    Use apenas em computadores pessoais.
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="register-username">Usuário</Label>
                  <Input
                    id="register-username"
                    type="text"
                    placeholder="Escolha um usuário"
                    value={registerData.username}
                    onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="seu@email.com"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Senha</Label>
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="Escolha uma senha"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-confirm">Confirmar Senha</Label>
                  <Input
                    id="register-confirm"
                    type="password"
                    placeholder="Confirme sua senha"
                    value={registerData.confirmPassword}
                    onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

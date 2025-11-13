import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LogOut, Home, Search, BookOpen, User, KeyRound } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { authStorage } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const handleClearCredentials = () => {
    authStorage.clearSavedCredentials();
    toast({
      title: 'Credenciais removidas',
      description: 'Suas credenciais salvas foram apagadas deste dispositivo.',
    });
  };

  if (!user) return null;

  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="text-2xl font-bold text-primary">PokéTracker</div>
          </Link>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link to="/dashboard" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Início
              </Link>
            </Button>
            
            <Button variant="ghost" asChild>
              <Link to="/search" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Buscar
              </Link>
            </Button>
            
            <Button variant="ghost" asChild>
              <Link to="/collection" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Coleção
              </Link>
            </Button>

            <div className="h-8 w-px bg-border" />
            
            <div className="flex items-center gap-3">
              <ThemeToggle />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {user.username}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleClearCredentials}>
                    <KeyRound className="mr-2 h-4 w-4" />
                    Esquecer credenciais salvas
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

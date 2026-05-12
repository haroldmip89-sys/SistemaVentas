import { createContext, useState, useEffect} from 'react';
import type { ReactNode } from 'react';
import { usuarioService } from '../services/usuarioService';
import type { LoginRequest, LoginResponse } from '../types/usuario';

interface AuthContextType {
  user: LoginResponse | null;
  login: (credentials: LoginRequest) => Promise<LoginResponse>;
  logout: () => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState< LoginResponse| null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Al cargar la app, verificamos si hay sesión en sessionStorage
  useEffect(() => {
    const savedUser = sessionStorage.getItem('usuario');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginRequest) => {
    const data = await usuarioService.login(credentials);
    
    // Guardamos el token en sessionStorage (para tus peticiones Axios)
    sessionStorage.setItem('usuario', JSON.stringify(data));
    
    // Guardamos el usuario para el estado de la UI
    setUser(data);
    return data;
  };

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
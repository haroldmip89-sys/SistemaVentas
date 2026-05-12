import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { JSX } from 'react';

interface Props {
  children?: JSX.Element;
  allowedRoles?: string[]; // Opcional: para restringir por ADMIN, VENTAS, etc.
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-violet-200 border-t-violet-600"></div>
          <p className="text-violet-600 font-bold animate-pulse">Cargando sesión...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    return <Navigate to="/no-permission" replace />; // Redirigir a una ruta segura si no tiene rol
  }

  // Si no hay children (usado como componente de ruta), renderiza el Outlet es automático por el Route de App.tsx
  return children ? children : <Outlet />;
}
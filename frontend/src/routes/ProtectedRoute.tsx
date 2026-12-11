// Usa react-router v8 diretamente (sem react-router-dom) para proteger rotas autenticadas e restringir por tipo_acesso.

import { Navigate, Outlet } from "react-router";
import { useAuth } from "../features/auth/AuthContext";
import type { TipoAcesso } from "../features/auth/auth.types";

interface ProtectedRouteProps {
  allowedRoles?: TipoAcesso[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, usuario } = useAuth();

  if (!isAuthenticated || !usuario) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(usuario.tipo_acesso)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

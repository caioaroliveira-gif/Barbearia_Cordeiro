// Mantém o usuário e o token sincronizados com o localStorage e limpa o cache do React Query ao sair (evitando vazar dados ao trocar entre contas de Administrador e Cliente).

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { STORAGE_TOKEN_KEY, STORAGE_USER_KEY } from "../../lib/api";
import type { LoginResposta, Usuario } from "./auth.types";

interface AuthContextData {
  usuario: Usuario | null;
  token: string | null;
  isAuthenticated: boolean;
  salvarSessao: (dados: LoginResposta) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

function lerUsuarioSalvo(): Usuario | null {
  try {
    const salvo = localStorage.getItem(STORAGE_USER_KEY);
    return salvo ? (JSON.parse(salvo) as Usuario) : null;
  } catch {
    localStorage.removeItem(STORAGE_USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_TOKEN_KEY),
  );
  const [usuario, setUsuario] = useState<Usuario | null>(lerUsuarioSalvo);

  function salvarSessao(dados: LoginResposta) {
    localStorage.setItem(STORAGE_TOKEN_KEY, dados.token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(dados.usuario));
    setToken(dados.token);
    setUsuario(dados.usuario);
  }

  function logout() {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUsuario(null);
    queryClient.clear();
  }

  const isAuthenticated = Boolean(token && usuario);

  return (
    <AuthContext.Provider
      value={{ usuario, token, isAuthenticated, salvarSessao, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider.");
  }
  return context;
}

// Centraliza a URL do backend, injeta o Bearer token automaticamente em toda requisição e inclui o helper extrairMensagemErro usando exatamente a chave erro que o seu backend devolve.

import axios from "axios";

export const STORAGE_TOKEN_KEY = "@barbearia:token";
export const STORAGE_USER_KEY = "@barbearia:usuario";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

// Envia o token JWT automaticamente se o usuário estiver logado
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Se o token expirar ou ficar inválido em uma rota protegida, limpa a sessão
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url ?? "");
    const ehLogin = url.includes("/usuarios/login");

    if (status === 401 && !ehLogin) {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// Lê a chave "erro" padronizada do backend
export function extrairMensagemErro(
  error: unknown,
  fallback = "Ocorreu um erro inesperado. Tente novamente."
): string {
  if (axios.isAxiosError<{ erro?: string }>(error)) {
    return error.response?.data?.erro || fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type {
  AtualizarUsuario,
  LoginDados,
  LoginResposta,
  NovoUsuario,
  Usuario,
} from "./auth.types";

async function loginRequest(dados: LoginDados): Promise<LoginResposta> {
  const { data } = await api.post<LoginResposta>("/usuarios/login", dados);
  return data;
}

async function cadastroRequest(dados: NovoUsuario): Promise<Usuario> {
  const { data } = await api.post<Usuario>("/usuarios", dados);
  return data;
}

async function listarUsuarios(): Promise<Usuario[]> {
  const { data } = await api.get<Usuario[]>("/usuarios");
  return data;
}

async function atualizarUsuario({
  id,
  dados,
}: {
  id: string;
  dados: AtualizarUsuario;
}): Promise<Usuario> {
  const { data } = await api.patch<Usuario>(`/usuarios/${id}`, dados);
  return data;
}

export function useLogin() {
  return useMutation({
    mutationFn: loginRequest,
  });
}

export function useCadastro() {
  return useMutation({
    mutationFn: cadastroRequest,
  });
}

export function useUsuarios() {
  return useQuery({
    queryKey: ["usuarios"],
    queryFn: listarUsuarios,
  });
}

export function useAtualizarUsuario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: atualizarUsuario,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}
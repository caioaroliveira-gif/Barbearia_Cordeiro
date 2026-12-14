import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type {
  AtualizarUsuario,
  LoginDados,
  LoginResposta,
  NovoBarbeiro,
  NovoCliente,
  Usuario,
} from "./auth.types";

export function useLogin() {
  return useMutation({
    mutationFn: async (dados: LoginDados) => {
      const { data } = await api.post<LoginResposta>("/usuarios/login", dados);
      return data;
    },
  });
}

export function useCadastro() {
  return useMutation({
    mutationFn: async (dados: NovoCliente) => {
      const { data } = await api.post<Usuario>("/usuarios", dados);
      return data;
    },
  });
}

export function useCriarBarbeiro() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dados: NovoBarbeiro) => {
      const { data } = await api.post<Usuario>("/usuarios/barbeiros", dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useUsuarios() {
  return useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      const { data } = await api.get<Usuario[]>("/usuarios");
      return data;
    },
  });
}

export function useAtualizarUsuario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      dados,
    }: {
      id: string;
      dados: AtualizarUsuario;
    }) => {
      const { data } = await api.patch<Usuario>(`/usuarios/${id}`, dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type {
  AtualizarServico,
  NovoServico,
  Servico,
} from "./servico.types";

export function useServicos() {
  return useQuery({
    queryKey: ["servicos"],
    queryFn: async () => {
      const { data } = await api.get<Servico[]>("/servicos");
      return data;
    },
  });
}

export function useCriarServico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dados: NovoServico) => {
      const { data } = await api.post<Servico>("/servicos", dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servicos"] });
    },
  });
}

export function useAtualizarServico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      dados,
    }: {
      id: string;
      dados: AtualizarServico;
    }) => {
      const { data } = await api.patch<Servico>(`/servicos/${id}`, dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servicos"] });
    },
  });
}

export function useExcluirServico() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/servicos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["servicos"] });
    },
  });
}
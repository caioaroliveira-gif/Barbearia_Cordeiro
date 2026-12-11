import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type { NovaVenda, Venda } from "./venda.types";

export function useVendas(enabled = true) {
  return useQuery({
    queryKey: ["vendas"],
    enabled,
    queryFn: async () => {
      const { data } = await api.get<Venda[]>("/vendas");
      return data;
    },
  });
}

export function useCriarVenda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dados: NovaVenda) => {
      const { data } = await api.post<Venda>("/vendas", dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendas"] });
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
    },
  });
}

export function useExcluirVenda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/vendas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendas"] });
      queryClient.invalidateQueries({ queryKey: ["produtos"] });
    },
  });
}
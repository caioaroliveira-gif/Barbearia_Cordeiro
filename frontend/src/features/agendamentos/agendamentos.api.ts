import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type {
  Agendamento,
  AtualizarAgendamento,
  NovoAgendamento,
} from "./agendamento.types";

export function useAgendamentos() {
  return useQuery({
    queryKey: ["agendamentos"],
    queryFn: async () => {
      const { data } = await api.get<Agendamento[]>("/agendamentos");
      return data;
    },
  });
}

export function useCriarAgendamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dados: NovoAgendamento) => {
      const { data } = await api.post<Agendamento>("/agendamentos", dados);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agendamentos"] });
    },
  });
}

export function useAtualizarAgendamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      dados,
    }: {
      id: string;
      dados: AtualizarAgendamento;
    }) => {
      const { data } = await api.patch<Agendamento>(
        `/agendamentos/${id}`,
        dados
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agendamentos"] });
    },
  });
}

export function useExcluirAgendamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/agendamentos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agendamentos"] });
    },
  });
}
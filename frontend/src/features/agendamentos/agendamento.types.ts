export type StatusAgendamento =
  | "Pendente"
  | "Confirmado"
  | "Cancelado"
  | "Concluído";

export interface ServicoAgendamento {
  id: string;
  nome: string;
  preco: number;
  tempo_duracao: number;
}

export interface Agendamento {
  id: string;
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  data_hora_fim: string;
  status: StatusAgendamento;
  servicos: ServicoAgendamento[];
}

export interface NovoAgendamento {
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  servicos: string[];
}

export interface AtualizarAgendamento {
  id_barbeiro?: string;
  data_hora_inicio?: string;
  servicos?: string[];
  status?: StatusAgendamento;
}
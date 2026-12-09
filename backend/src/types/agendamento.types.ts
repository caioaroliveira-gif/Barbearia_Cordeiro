export type StatusAgendamento = "Pendente" | "Confirmado" | "Cancelado" | "Concluído";

export interface Agendamento {
  id: string;
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  data_hora_fim: string;
  status: StatusAgendamento;
}

export interface NovoAgendamento {
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  servicos: string[]; // lista de IDs dos serviços escolhidos
}

export interface AtualizarAgendamento {
  id_barbeiro?: string;
  data_hora_inicio?: string;
  servicos?: string[];
  status?: StatusAgendamento;
}
export interface Servico {
  id: string;
  nome: string;
  descricao?: string | null;
  preco: number;
  tempo_duracao: number;
}

export interface NovoServico {
  nome: string;
  descricao?: string;
  preco: number;
  tempo_duracao: number;
}

export interface AtualizarServico {
  nome?: string;
  descricao?: string;
  preco?: number;
  tempo_duracao?: number;
}
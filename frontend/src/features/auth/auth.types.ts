export type TipoAcesso = "Cliente" | "Barbeiro" | "Administrador";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  tipo_acesso: TipoAcesso;
  telefone?: string | null;
  pontos_fidelidade: number;
  horario_expediente?: string | null;
  dias_folga?: string | null;
}

// Cadastro público: apenas Cliente
export interface NovoCliente {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
}

// Cadastro restrito ao Administrador: apenas Barbeiro
export interface NovoBarbeiro {
  nome: string;
  email: string;
  senha: string;
  telefone?: string;
  horario_expediente?: string;
  dias_folga?: string;
}

export interface AtualizarUsuario {
  nome?: string;
  email?: string;
  senha?: string;
  telefone?: string;
  pontos_fidelidade?: number;
  horario_expediente?: string;
  dias_folga?: string;
}

export interface LoginDados {
  email: string;
  senha: string;
}

export interface LoginResposta {
  usuario: Usuario;
  token: string;
}
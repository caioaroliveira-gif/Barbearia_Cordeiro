// Espelha o usuario.types.ts do backend (sem expor senha no Usuario autenticado e aceitando null nos campos opcionais vindos do PostgreSQL).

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

export interface NovoUsuario {
  nome: string;
  email: string;
  senha: string;
  tipo_acesso: TipoAcesso;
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
export type TipoAcesso = "Cliente" | "Barbeiro" | "Administrador";

// Como o usuário vem do banco de dados
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  tipo_acesso: TipoAcesso;
  telefone?: string;
  pontos_fidelidade: number;
  horario_expediente?: string;
  dias_folga?: string;
}

// Dados para cadastrar um novo usuário (sem id, pois o banco/código gera)
export interface NovoUsuario {
  nome: string;
  email: string;
  senha: string;
  tipo_acesso: TipoAcesso;
  telefone?: string;
  horario_expediente?: string;
  dias_folga?: string;
}

// Dados para atualizar (tudo opcional)
export interface AtualizarUsuario {
  nome?: string;
  email?: string;
  senha?: string;
  telefone?: string;
  pontos_fidelidade?: number;
  horario_expediente?: string;
  dias_folga?: string;
}

// Dados para o login
export interface LoginDados {
  email: string;
  senha: string;
}
import { Response } from "express";

// Formato de UUID (usado para validar os ids que chegam na URL e no corpo)
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Erro de regra de negócio, já com o status HTTP que deve ser devolvido
export class ErroNegocio extends Error {
  status: number;

  constructor(mensagem: string, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

// Inteiro dentro do limite da coluna INT do Postgres
export function ehInteiro(valor: any, minimo: number): boolean {
  return Number.isInteger(valor) && valor >= minimo && valor <= 2147483647;
}

// Preço compatível com DECIMAL(10,2)
export function ehPreco(valor: any): boolean {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0 && valor <= 99999999.99;
}

// Códigos de erro do PostgreSQL:
// 23505 = valor duplicado, 23503 = chave estrangeira, 22003 = número fora do limite,
// 22007 e 22008 = data/hora inválida
export function tratarErro(e: any, res: Response) {
  if (e instanceof ErroNegocio) {
    res.status(e.status).json({ erro: e.message });
  } else if (e.code === "23505") {
    res.status(409).json({ erro: "Registro duplicado" });
  } else if (e.code === "23503") {
    res.status(409).json({ erro: "Operação não permitida: o registro está vinculado a outros dados" });
  } else if (e.code === "22003") {
    res.status(400).json({ erro: "Valor numérico fora do limite permitido" });
  } else if (e.code === "22007" || e.code === "22008") {
    res.status(400).json({ erro: "Data ou hora inválida" });
  } else {
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
}

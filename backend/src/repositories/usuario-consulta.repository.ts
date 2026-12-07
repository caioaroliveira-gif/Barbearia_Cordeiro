import { Knex } from "knex";
import { db } from "../database/connection";

// Consulta mínima na tabela usuario, só para validar cliente/barbeiro
// nos agendamentos e nas vendas (o CRUD de usuário fica no módulo de usuário).
export const usuarioConsulta = {
  // travar = true trava a linha até o fim da transação (usado no agendamento)
  buscar(id: string, conn: Knex = db, travar = false) {
    const consulta = conn("usuario").select("id", "tipo_acesso").where({ id }).first();
    if (travar) consulta.forUpdate();
    return consulta;
  },
};

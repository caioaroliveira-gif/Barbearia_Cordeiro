import { Knex } from "knex";
import { db } from "../database/connection";

export interface ServicoDados {
  nome: string;
  descricao?: string | null;
  preco: number;
  tempo_duracao: number;
}

export const servicoRepository = {
  async create(dados: ServicoDados & { id: string }, conn: Knex = db) {
    const [servico] = await conn("servico").insert(dados).returning("*");
    return servico;
  },

  findAll(conn: Knex = db) {
    return conn("servico").select("*").orderBy("nome");
  },

  findById(id: string, conn: Knex = db) {
    return conn("servico").select("*").where({ id }).first();
  },

  findByIds(ids: string[], conn: Knex = db) {
    return conn("servico").select("*").whereIn("id", ids);
  },

  async update(id: string, dados: Partial<ServicoDados>, conn: Knex = db) {
    const [servico] = await conn("servico").where({ id }).update(dados).returning("*");
    return servico; // undefined se o id não existir
  },

  delete(id: string, conn: Knex = db) {
    return conn("servico").where({ id }).del(); // devolve quantas linhas foram apagadas
  },
};

import { knex } from "../database/knex.js";
import { NovoServico, AtualizarServico } from "../types/servico.types.js";

export const servicoRepository = {
  async create(dados: NovoServico) {
    const [servico] = await knex("servico").insert(dados).returning("*");
    return servico;
  },

  findAll() {
    return knex("servico").select("*").orderBy("nome");
  },

  findById(id: string) {
    return knex("servico").select("*").where({ id }).first();
  },

  findByIds(ids: string[]) {
    return knex("servico").select("*").whereIn("id", ids);
  },

  async update(id: string, dados: AtualizarServico) {
    const [servico] = await knex("servico")
      .where({ id })
      .update(dados)
      .returning("*");
    return servico;
  },

  delete(id: string) {
    return knex("servico").where({ id }).del();
  },
};

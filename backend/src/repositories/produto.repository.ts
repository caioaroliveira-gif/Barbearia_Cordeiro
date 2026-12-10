import { knex } from "../database/knex.js";
import { NovoProduto, AtualizarProduto } from "../types/produto.types.js";

export const produtoRepository = {
  async create(dados: NovoProduto) {
    const [produto] = await knex("produto").insert(dados).returning("*");
    return produto;
  },

  findAll() {
    return knex("produto").select("*").orderBy("nome");
  },

  findById(id: string) {
    return knex("produto").select("*").where({ id }).first();
  },

  findByIds(ids: string[]) {
    return knex("produto").select("*").whereIn("id", ids);
  },

  async update(id: string, dados: AtualizarProduto) {
    const [produto] = await knex("produto")
      .where({ id })
      .update(dados)
      .returning("*");
    return produto;
  },

  delete(id: string) {
    return knex("produto").where({ id }).del();
  },

  baixarEstoque(id: string, quantidade: number) {
    return knex("produto")
      .where({ id })
      .decrement("quantidade_estoque", quantidade);
  },

  devolverEstoque(id: string, quantidade: number) {
    return knex("produto")
      .where({ id })
      .increment("quantidade_estoque", quantidade);
  },
};

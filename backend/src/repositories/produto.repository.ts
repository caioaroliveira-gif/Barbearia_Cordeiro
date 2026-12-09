import { Knex } from "knex";
import { knex } from "../database/knex.js";

export interface ProdutoDados {
  nome: string;
  preco: number;
  quantidade_estoque?: number;
  estoque_minimo?: number;
}

export const produtoRepository = {
  async create(dados: ProdutoDados & { id: string }, conn: Knex = knex) {
    const [produto] = await conn("produto").insert(dados).returning("*");
    return produto;
  },

  findAll(conn: Knex = knex) {
    return conn("produto").select("*").orderBy("nome");
  },

  finknexyId(id: string, conn: Knex = knex) {
    return conn("produto").select("*").where({ id }).first();
  },

  // Busca vários produtos e trava as linhas até o fim da transação.
  // Usado na venda, para dois caixas não venderem o mesmo estoque ao mesmo tempo.
  finknexyIdsParaVenda(ids: string[], conn: Knex = knex) {
    return conn("produto")
      .select("*")
      .whereIn("id", ids)
      .orderBy("id")
      .forUpdate();
  },

  async update(id: string, dados: Partial<ProdutoDados>, conn: Knex = knex) {
    const [produto] = await conn("produto")
      .where({ id })
      .update(dados)
      .returning("*");
    return produto; // undefined se o id não existir
  },

  delete(id: string, conn: Knex = knex) {
    return conn("produto").where({ id }).del();
  },

  baixarEstoque(id: string, quantidade: number, conn: Knex = knex) {
    return conn("produto")
      .where({ id })
      .decrement("quantidade_estoque", quantidade);
  },

  devolverEstoque(id: string, quantidade: number, conn: Knex = knex) {
    return conn("produto")
      .where({ id })
      .increment("quantidade_estoque", quantidade);
  },
};

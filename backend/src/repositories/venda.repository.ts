import { knex } from "../database/knex.js";
import { ItemVenda } from "../types/venda.types.js";

const COLUNAS = [
  "id",
  "id_cliente",
  knex.raw(`to_char(data_hora, 'YYYY-MM-DD"T"HH24:MI:SS') as data_hora`),
  "valor_total",
];

export const vendaRepository = {
  async create(dados: { id_cliente: string; valor_total: number }) {
    const [venda] = await knex("venda")
      .insert({ ...dados, data_hora: knex.fn.now() })
      .returning("*");
    return venda;
  },

  findAll() {
    return knex("venda").select(COLUNAS).orderBy("data_hora", "desc");
  },

  findById(id: string) {
    return knex("venda").select(COLUNAS).where({ id }).first();
  },

  delete(id: string) {
    return knex("venda").where({ id }).del();
  },

  // ---- tabela item_venda ----

  inserirItens(id_venda: string, itens: ItemVenda[]) {
    const linhas = itens.map((item) => ({ id_venda, ...item }));
    return knex("item_venda").insert(linhas);
  },

  removerItens(id_venda: string) {
    return knex("item_venda").where({ id_venda }).del();
  },

  buscarItens(ids_venda: string[]) {
    return knex("item_venda as iv")
      .join("produto as p", "p.id", "iv.id_produto")
      .whereIn("iv.id_venda", ids_venda)
      .select("iv.id_venda", "iv.id_produto", "p.nome", "iv.quantidade");
  },
};
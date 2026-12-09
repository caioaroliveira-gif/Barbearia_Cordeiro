import { Knex } from "knex";
import { knex } from "../database/knex.js";

const COLUNAS = [
  "id",
  "id_cliente",
  knex.raw(`to_char(data_hora, 'YYYY-MM-DD"T"HH24:MI:SS') as data_hora`),
  "valor_total",
];

export interface ItemVenda {
  id_produto: string;
  quantidade: number;
}

export const vendaRepository = {
  create(
    dados: { id: string; id_cliente: string; valor_total: number },
    conn: Knex = knex,
  ) {
    // data_hora recebe o momento atual do banco
    return conn("venda").insert({ ...dados, data_hora: conn.fn.now() });
  },

  findAll(conn: Knex = knex) {
    return conn("venda").select(COLUNAS).orderBy("data_hora", "desc");
  },

  finknexyId(id: string, conn: Knex = knex) {
    return conn("venda").select(COLUNAS).where({ id }).first();
  },

  delete(id: string, conn: Knex = knex) {
    return conn("venda").where({ id }).del();
  },

  // ---- tabela item_venda ----

  inserirItens(id_venda: string, itens: ItemVenda[], conn: Knex = knex) {
    const linhas = itens.map((item) => ({ id_venda, ...item }));
    return conn("item_venda").insert(linhas);
  },

  removerItens(id_venda: string, conn: Knex = knex) {
    return conn("item_venda").where({ id_venda }).del();
  },

  // Itens de várias vendas de uma vez (uma consulta só)
  buscarItens(ids_venda: string[], conn: Knex = knex) {
    return conn("item_venda as iv")
      .join("produto as p", "p.id", "iv.id_produto")
      .whereIn("iv.id_venda", ids_venda)
      .select("iv.id_venda", "iv.id_produto", "p.nome", "iv.quantidade");
  },
};

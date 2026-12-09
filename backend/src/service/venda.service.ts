import { Knex } from "knex";
import { randomUUID } from "node:crypto";
import { db } from "../database/connection";
import { vendaRepository, ItemVenda } from "../repositories/venda.repository";
import { produtoRepository } from "../repositories/produto.repository";
import { usuarioConsulta } from "../repositories/usuario-consulta.repository";
import { ErroNegocio } from "../utils/helpers";

export interface NovaVenda {
  id_cliente: string;
  itens: ItemVenda[];
}

// Junta os itens em cada venda (uma consulta para todas)
async function anexarItens(vendas: any[], conn: Knex = db) {
  if (vendas.length === 0) return [];

  const ids = vendas.map((v) => v.id);
  const itens = await vendaRepository.buscarItens(ids, conn);

  return vendas.map((v) => ({
    ...v,
    itens: itens
      .filter((i) => i.id_venda === v.id)
      .map(({ id_produto, nome, quantidade }) => ({ id_produto, nome, quantidade })),
  }));
}

async function buscarCompleta(id: string, conn: Knex = db) {
  const venda = await vendaRepository.findById(id, conn);
  if (!venda) return undefined;
  const [completa] = await anexarItens([venda], conn);
  return completa;
}

export const vendaService = {
  // RF-008: registra a venda e dá baixa no estoque, tudo na mesma transação
  async create(dados: NovaVenda) {
    return db.transaction(async (trx) => {
      const cliente = await usuarioConsulta.buscar(dados.id_cliente, trx);
      if (!cliente || cliente.tipo_acesso !== "Cliente") {
        throw new ErroNegocio("id_cliente não corresponde a um cliente");
      }

      const ids = dados.itens.map((item) => item.id_produto);
      const produtos = await produtoRepository.findByIdsParaVenda(ids, trx);
      if (produtos.length !== ids.length) {
        throw new ErroNegocio("Um ou mais produtos não foram encontrados");
      }

      // valor_total calculado no servidor (em centavos, para não errar nas casas decimais)
      let totalCentavos = 0;
      for (const item of dados.itens) {
        const produto = produtos.find((p) => p.id === item.id_produto);
        if (produto.quantidade_estoque < item.quantidade) {
          throw new ErroNegocio(
            `Estoque insuficiente para "${produto.nome}" (disponível: ${produto.quantidade_estoque})`,
            409
          );
        }
        totalCentavos += Math.round(Number(produto.preco) * 100) * item.quantidade;
      }

      const valorTotal = totalCentavos / 100;
      if (valorTotal > 99999999.99) {
        throw new ErroNegocio("O valor total da venda excede o limite permitido");
      }

      const id = randomUUID();
      await vendaRepository.create({ id, id_cliente: dados.id_cliente, valor_total: valorTotal }, trx);
      await vendaRepository.inserirItens(id, dados.itens, trx);

      for (const item of dados.itens) {
        await produtoRepository.baixarEstoque(item.id_produto, item.quantidade, trx);
      }

      return buscarCompleta(id, trx);
    });
  },

  async getAll() {
    const vendas = await vendaRepository.findAll();
    return anexarItens(vendas);
  },

  getById(id: string) {
    return buscarCompleta(id);
  },

  // Excluir uma venda devolve os produtos ao estoque
  async delete(id: string) {
    return db.transaction(async (trx) => {
      const itens = await vendaRepository.buscarItens([id], trx);

      for (const item of itens) {
        await produtoRepository.devolverEstoque(item.id_produto, item.quantidade, trx);
      }

      await vendaRepository.removerItens(id, trx);
      return vendaRepository.delete(id, trx); // quantas linhas foram apagadas
    });
  },
};

import { vendaRepository } from "../repositories/venda.repository.js";
import { produtoRepository } from "../repositories/produto.repository.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { NovaVenda } from "../types/venda.types.js";
import { ErroNegocio } from "../utils/helpers.js";

// Junta os itens em cada venda
async function anexarItens(vendas: any[]) {
  if (vendas.length === 0) return [];

  const ids = vendas.map((v) => v.id);
  const itens = await vendaRepository.buscarItens(ids);

  return vendas.map((v) => ({
    ...v,
    itens: itens
      .filter((i) => i.id_venda === v.id)
      .map(({ id_produto, nome, quantidade }) => ({
        id_produto,
        nome,
        quantidade,
      })),
  }));
}

async function buscarCompleta(id: string) {
  const venda = await vendaRepository.findById(id);
  if (!venda) return undefined;
  const [completa] = await anexarItens([venda]);
  return completa;
}

export const vendaService = {
  async create(dados: NovaVenda) {
    const cliente = await usuarioRepository.findById(dados.id_cliente);
    if (!cliente || cliente.tipo_acesso !== "Cliente") {
      throw new ErroNegocio("id_cliente não corresponde a um cliente.");
    }

    const ids = dados.itens.map((item) => item.id_produto);
    const produtos = await produtoRepository.findByIds(ids);
    if (produtos.length !== ids.length) {
      throw new ErroNegocio("Um ou mais produtos não foram encontrados.");
    }

    let valorTotal = 0;
    for (const item of dados.itens) {
      const produto = produtos.find((p) => p.id === item.id_produto);
      if (!produto) {
        throw new ErroNegocio("Produto não encontrado.");
      }

      if (produto.quantidade_estoque < item.quantidade) {
        throw new ErroNegocio(
          `Estoque insuficiente para "${produto.nome}" (disponível: ${produto.quantidade_estoque}).`,
          409
        );
      }

      valorTotal += Number(produto.preco) * item.quantidade;
    }

    valorTotal = Number(valorTotal.toFixed(2));

    const vendaCriada = await vendaRepository.create({
      id_cliente: dados.id_cliente,
      valor_total: valorTotal,
    });

    await vendaRepository.inserirItens(vendaCriada.id, dados.itens);

    for (const item of dados.itens) {
      await produtoRepository.baixarEstoque(item.id_produto, item.quantidade);
    }

    return buscarCompleta(vendaCriada.id);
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
    const itens = await vendaRepository.buscarItens([id]);

    for (const item of itens) {
      await produtoRepository.devolverEstoque(item.id_produto, item.quantidade);
    }

    await vendaRepository.removerItens(id);
    return vendaRepository.delete(id);
  },
};
import { produtoRepository } from "../repositories/produto.repository.js";
import { NovoProduto, AtualizarProduto } from "../types/produto.types.js";

export const produtoService = {
  create(dados: NovoProduto) {
    return produtoRepository.create(dados);
  },

  getAll() {
    return produtoRepository.findAll();
  },

  getById(id: string) {
    return produtoRepository.findById(id);
  },

  update(id: string, dados: AtualizarProduto) {
    return produtoRepository.update(id, dados);
  },

  delete(id: string) {
    return produtoRepository.delete(id);
  },
};
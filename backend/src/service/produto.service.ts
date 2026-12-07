import { randomUUID } from "node:crypto";
import { produtoRepository, ProdutoDados } from "../repositories/produto.repository";

export const produtoService = {
  create(dados: ProdutoDados) {
    // a coluna id não tem valor padrão no banco, então o UUID é gerado aqui
    return produtoRepository.create({ ...dados, id: randomUUID() });
  },

  getAll() {
    return produtoRepository.findAll();
  },

  getById(id: string) {
    return produtoRepository.findById(id);
  },

  update(id: string, dados: Partial<ProdutoDados>) {
    return produtoRepository.update(id, dados);
  },

  delete(id: string) {
    return produtoRepository.delete(id);
  },
};

import { randomUUID } from "node:crypto";
import { servicoRepository, ServicoDados } from "../repositories/servico.repository";

export const servicoService = {
  create(dados: ServicoDados) {
    // a coluna id não tem valor padrão no banco, então o UUID é gerado aqui
    return servicoRepository.create({ ...dados, id: randomUUID() });
  },

  getAll() {
    return servicoRepository.findAll();
  },

  getById(id: string) {
    return servicoRepository.findById(id);
  },

  update(id: string, dados: Partial<ServicoDados>) {
    return servicoRepository.update(id, dados);
  },

  delete(id: string) {
    return servicoRepository.delete(id);
  },
};

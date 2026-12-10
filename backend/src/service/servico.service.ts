import { servicoRepository } from "../repositories/servico.repository.js";
import { NovoServico, AtualizarServico } from "../types/servico.types.js";

export const servicoService = {
  create(dados: NovoServico) {
    return servicoRepository.create(dados);
  },

  getAll() {
    return servicoRepository.findAll();
  },

  getById(id: string) {
    return servicoRepository.findById(id);
  },

  update(id: string, dados: AtualizarServico) {
    return servicoRepository.update(id, dados);
  },

  delete(id: string) {
    return servicoRepository.delete(id);
  },
};

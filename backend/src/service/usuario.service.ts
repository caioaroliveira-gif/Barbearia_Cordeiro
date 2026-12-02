import type { CriarUsuario } from "../types/usuario";
import { usuarioRepository } from "../repositories/usuario.repository";

class UsuarioService {
  async create(usuario: CriarUsuario) {
    return await usuarioRepository.create(usuario);
  }
  async getAll() {
    return await usuarioRepository.getAll();
  }
  async getById(id: string) {
    return await usuarioRepository.getById(id);
  }
  async update(id: string, dados: CriarUsuario) {
    return await usuarioRepository.update(id, dados);
  }
  async delete(id: string) {
    return await usuarioRepository.delete(id)
  }
}
export const usuarioService = new UsuarioService();

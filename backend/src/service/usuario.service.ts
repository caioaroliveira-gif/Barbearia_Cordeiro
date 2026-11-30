import type { CriarUsuario } from "../types/usuario";
import { usuarioRepository } from "../repositories/usuario.repository";

class UsuarioService {
  async create(usuario: CriarUsuario) {
    return await usuarioRepository.create(usuario);
  }
}
export const usuarioService = new UsuarioService();

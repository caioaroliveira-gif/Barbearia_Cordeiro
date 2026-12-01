import { knex } from "../database/knex.js";
import type { CriarUsuario } from "../types/usuario.js";

class UsuarioRepository {
  async create(dados: CriarUsuario) {
    const [usuarioCriado] = await knex("usuario").insert(dados).returning("*");
    return usuarioCriado;
  }
}
export const usuarioRepository = new UsuarioRepository();

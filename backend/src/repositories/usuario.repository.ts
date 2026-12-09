import { knex } from "../database/knex.js";
import { NovoUsuario } from "../types/usuario.types.js";

class UsuarioRepository {
  async create(dados: NovoUsuario) {
    const [usuarioCriado] = await knex("usuario").insert(dados).returning("*");
    return usuarioCriado;
  }
  async getAll() {
    const usuarios = await knex("usuarios").select("*").returning("*");
    return usuarios;
  }
  async getById(id: string) {
    const [usuario] = await knex("usuarios")
      .where({ id })
      .select("*")
      .returning("*");
    return usuario;
  }
  async update(id: string, dados: NovoUsuario) {
    const [usuarioAtualizado] = await knex("ususarios")
      .where({ id })
      .update(dados)
      .returning("*");
    return usuarioAtualizado;
  }
  async delete(id: string) {
    const [usuarioDeletado] = await knex("usuarios")
      .where({ id })
      .delete()
      .returning("*");
    return {
      usuario_deletado: {
        status: "Ok",
        message: "Usuario deletado com sucesso",
        usuarioDeletado,
      },
    };
  }
}
export const usuarioRepository = new UsuarioRepository();

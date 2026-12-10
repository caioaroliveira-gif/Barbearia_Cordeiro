import { knex } from "../database/knex.js";
import { NovoUsuario, AtualizarUsuario } from "../types/usuario.types.js";

// Lista de colunas retornadas nas consultas para nunca vazar a senha
const COLUNAS_PUBLICAS = [
  "id",
  "nome",
  "email",
  "tipo_acesso",
  "telefone",
  "pontos_fidelidade",
  "horario_expediente",
  "dias_folga",
];

export const usuarioRepository = {
  async create(dados: NovoUsuario) {
    const [usuario] = await knex("usuario")
      .insert(dados)
      .returning(COLUNAS_PUBLICAS);
    return usuario;
  },

  findAll(tipo_acesso?: string) {
    const consulta = knex("usuario").select(COLUNAS_PUBLICAS).orderBy("nome");

    if (tipo_acesso) {
      consulta.where({ tipo_acesso });
    }

    return consulta;
  },

  findById(id: string) {
    return knex("usuario").select(COLUNAS_PUBLICAS).where({ id }).first();
  },

  // Aqui trazemos "*" (incluindo senha) apenas para validar o login
  findByEmail(email: string) {
    return knex("usuario").select("*").where({ email }).first();
  },

  async update(id: string, dados: AtualizarUsuario) {
    const [usuario] = await knex("usuario")
      .where({ id })
      .update(dados)
      .returning(COLUNAS_PUBLICAS);
    return usuario;
  },

  delete(id: string) {
    return knex("usuario").where({ id }).del();
  },
};
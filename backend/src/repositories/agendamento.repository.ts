import { knex } from "../database/knex.js";
import { Agendamento } from "../types/agendamento.types.js"

const FORMATO = `'YYYY-MM-DD"T"HH24:MI:SS'`;

const COLUNAS = [
  "id",
  "id_cliente",
  "id_barbeiro",
  knex.raw(`to_char(data_hora_inicio, ${FORMATO}) as data_hora_inicio`),
  knex.raw(`to_char(data_hora_fim, ${FORMATO}) as data_hora_fim`),
  "status",
];

type DadosAgendamento = Omit<Agendamento, "id">;

export const agendamentoRepository = {
  async create(dados: DadosAgendamento) {
    const [agendamento] = await knex("agendamento")
      .insert(dados)
      .returning("*");
    return agendamento;
  },

  findAll() {
    return knex("agendamento").select(COLUNAS).orderBy("data_hora_inicio");
  },

  findById(id: string) {
    return knex("agendamento").select(COLUNAS).where({ id }).first();
  },

  update(id: string, dados: Partial<DadosAgendamento>) {
    return knex("agendamento").where({ id }).update(dados);
  },

  delete(id: string) {
    return knex("agendamento").where({ id }).del();
  },

  // ---- tabela agendamento_servico ----

  inserirServicos(id_agendamento: string, ids_servico: string[]) {
    const linhas = ids_servico.map((id_servico) => ({
      id_agendamento,
      id_servico,
    }));
    return knex("agendamento_servico").insert(linhas);
  },

  removerServicos(id_agendamento: string) {
    return knex("agendamento_servico").where({ id_agendamento }).del();
  },

  buscarServicos(ids_agendamento: string[]) {
    return knex("agendamento_servico as ags")
      .join("servico as s", "s.id", "ags.id_servico")
      .whereIn("ags.id_agendamento", ids_agendamento)
      .select(
        "ags.id_agendamento",
        "s.id",
        "s.nome",
        "s.preco",
        "s.tempo_duracao"
      );
  },

  // ---- regras do agendamento ----

  // Soma a duração total dos serviços ao horário de início no PostgreSQL
  async calcularFim(inicio: string, minutos: number): Promise<string> {
    const resultado = await knex.raw(
      `select to_char(?::timestamp + (?::int * interval '1 minute'), ${FORMATO}) as fim`,
      [inicio, minutos]
    );
    return resultado.rows[0].fim;
  },

  // Verifica se o barbeiro já tem outro agendamento (não cancelado) nesse intervalo
  async temConflito(
    id_barbeiro: string,
    inicio: string,
    fim: string,
    ignorarId: string | null
  ): Promise<boolean> {
    const consulta = knex("agendamento")
      .where({ id_barbeiro })
      .whereNot("status", "Cancelado")
      .where("data_hora_inicio", "<", fim)
      .where("data_hora_fim", ">", inicio);

    if (ignorarId) {
      consulta.whereNot("id", ignorarId);
    }

    const encontrado = await consulta.first("id");
    return encontrado !== undefined;
  },
};
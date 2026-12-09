import { Knex } from "knex";
import { knex } from "../database/knex.js";

// As datas são devolvidas como texto "AAAA-MM-DDTHH:MM:SS" (horário local, sem fuso),
// porque as colunas são "timestamp without time zone". Assim a data não muda de horário na ida e na volta.
const FORMATO = `'YYYY-MM-DD"T"HH24:MI:SS'`;

const COLUNAS = [
  "id",
  "id_cliente",
  "id_barbeiro",
  knex.raw(`to_char(data_hora_inicio, ${FORMATO}) as data_hora_inicio`),
  knex.raw(`to_char(data_hora_fim, ${FORMATO}) as data_hora_fim`),
  "status",
];

export interface AgendamentoDados {
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  data_hora_fim: string;
  status: string;
}

export const agendamentoRepository = {
  create(dados: AgendamentoDados & { id: string }, conn: Knex = knex) {
    return conn("agendamento").insert(dados);
  },

  findAll(conn: Knex = knex) {
    return conn("agendamento").select(COLUNAS).orderBy("data_hora_inicio");
  },

  finknexyId(id: string, conn: Knex = knex) {
    return conn("agendamento").select(COLUNAS).where({ id }).first();
  },

  update(id: string, dados: Partial<AgendamentoDados>, conn: Knex = knex) {
    return conn("agendamento").where({ id }).update(dados);
  },

  delete(id: string, conn: Knex = knex) {
    return conn("agendamento").where({ id }).del();
  },

  // ---- tabela agendamento_servico ----

  inserirServicos(
    id_agendamento: string,
    ids_servico: string[],
    conn: Knex = knex,
  ) {
    const linhas = ids_servico.map((id_servico) => ({
      id_agendamento,
      id_servico,
    }));
    return conn("agendamento_servico").insert(linhas);
  },

  removerServicos(id_agendamento: string, conn: Knex = knex) {
    return conn("agendamento_servico").where({ id_agendamento }).del();
  },

  // Serviços de vários agendamentos de uma vez (uma consulta só)
  buscarServicos(ids_agendamento: string[], conn: Knex = knex) {
    return conn("agendamento_servico as ags")
      .join("servico as s", "s.id", "ags.id_servico")
      .whereIn("ags.id_agendamento", ids_agendamento)
      .select(
        "ags.id_agendamento",
        "s.id",
        "s.nome",
        "s.preco",
        "s.tempo_duracao",
      );
  },

  // ---- regras do agendamento ----

  // RN-002: data/hora final = início + soma da duração dos serviços (calculado no Postgres)
  async calcularFim(
    inicio: string,
    minutos: number,
    conn: Knex = knex,
  ): Promise<string> {
    const resultado = await conn.raw(
      `select to_char(?::timestamp + (?::int * interval '1 minute'), ${FORMATO}) as fim`,
      [inicio, minutos],
    );
    return resultado.rows[0].fim;
  },

  // RN-001: já existe agendamento (não cancelado) desse barbeiro que se sobrepõe ao horário?
  async temConflito(
    id_barbeiro: string,
    inicio: string,
    fim: string,
    ignorarId: string | null,
    conn: Knex = knex,
  ): Promise<boolean> {
    const consulta = conn("agendamento")
      .where({ id_barbeiro })
      .whereNot("status", "Cancelado")
      .where("data_hora_inicio", "<", fim)
      .where("data_hora_fim", ">", inicio);

    if (ignorarId) consulta.whereNot("id", ignorarId);

    const encontrado = await consulta.first("id");
    return encontrado !== undefined;
  },
};

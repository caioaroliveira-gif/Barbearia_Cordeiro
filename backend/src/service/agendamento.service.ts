import { Knex } from "knex";
import { randomUUID } from "node:crypto";
import { db } from "../database/connection";
import { agendamentoRepository } from "../repositories/agendamento.repository";
import { servicoRepository } from "../repositories/servico.repository";
import { usuarioConsulta } from "../repositories/usuario-consulta.repository";
import { ErroNegocio } from "../utils/helpers";

export interface NovoAgendamento {
  id_cliente: string;
  id_barbeiro: string;
  data_hora_inicio: string;
  servicos: string[];
}

export interface AlteracaoAgendamento {
  id_barbeiro?: string;
  data_hora_inicio?: string;
  servicos?: string[];
  status?: string;
}

// Junta a lista de serviços em cada agendamento (uma consulta para todos)
async function anexarServicos(agendamentos: any[], conn: Knex = db) {
  if (agendamentos.length === 0) return [];

  const ids = agendamentos.map((a) => a.id);
  const servicos = await agendamentoRepository.buscarServicos(ids, conn);

  return agendamentos.map((a) => ({
    ...a,
    servicos: servicos
      .filter((s) => s.id_agendamento === a.id)
      .map(({ id, nome, preco, tempo_duracao }) => ({ id, nome, preco, tempo_duracao })),
  }));
}

async function buscarCompleto(id: string, conn: Knex = db) {
  const agendamento = await agendamentoRepository.findById(id, conn);
  if (!agendamento) return undefined;
  const [completo] = await anexarServicos([agendamento], conn);
  return completo;
}

// Confere se todos os serviços existem e soma a duração em minutos
async function somarDuracao(ids: string[], conn: Knex) {
  const servicos = await servicoRepository.findByIds(ids, conn);
  if (servicos.length !== ids.length) {
    throw new ErroNegocio("Um ou mais serviços não foram encontrados");
  }
  return servicos.reduce((total, s) => total + s.tempo_duracao, 0);
}

async function validarBarbeiro(barbeiro: any) {
  if (!barbeiro || barbeiro.tipo_acesso !== "Barbeiro") {
    throw new ErroNegocio("id_barbeiro não corresponde a um barbeiro");
  }
}

export const agendamentoService = {
  async create(dados: NovoAgendamento) {
    return db.transaction(async (trx) => {
      // trava a linha do barbeiro: dois agendamentos ao mesmo tempo para ele ficam em fila (RN-001)
      const barbeiro = await usuarioConsulta.buscar(dados.id_barbeiro, trx, true);
      await validarBarbeiro(barbeiro);

      const cliente = await usuarioConsulta.buscar(dados.id_cliente, trx);
      if (!cliente || cliente.tipo_acesso !== "Cliente") {
        throw new ErroNegocio("id_cliente não corresponde a um cliente");
      }

      const minutos = await somarDuracao(dados.servicos, trx);
      const fim = await agendamentoRepository.calcularFim(dados.data_hora_inicio, minutos, trx);

      const ocupado = await agendamentoRepository.temConflito(
        dados.id_barbeiro,
        dados.data_hora_inicio,
        fim,
        null,
        trx
      );
      if (ocupado) {
        throw new ErroNegocio("O barbeiro já tem um agendamento nesse horário", 409);
      }

      const id = randomUUID();
      await agendamentoRepository.create(
        {
          id,
          id_cliente: dados.id_cliente,
          id_barbeiro: dados.id_barbeiro,
          data_hora_inicio: dados.data_hora_inicio,
          data_hora_fim: fim,
          status: "Pendente",
        },
        trx
      );
      await agendamentoRepository.inserirServicos(id, dados.servicos, trx);

      return buscarCompleto(id, trx);
    });
  },

  async getAll() {
    const agendamentos = await agendamentoRepository.findAll();
    return anexarServicos(agendamentos);
  },

  getById(id: string) {
    return buscarCompleto(id);
  },

  // Serve para confirmar, cancelar ou reagendar (RF-006)
  async update(id: string, dados: AlteracaoAgendamento) {
    return db.transaction(async (trx) => {
      const atual = await agendamentoRepository.findById(id, trx);
      if (!atual) return undefined;

      const idBarbeiro = dados.id_barbeiro ?? atual.id_barbeiro;
      const inicio = dados.data_hora_inicio ?? atual.data_hora_inicio;
      const status = dados.status ?? atual.status;

      const barbeiro = await usuarioConsulta.buscar(idBarbeiro, trx, true);
      if (dados.id_barbeiro) await validarBarbeiro(barbeiro);

      // O horário final só é recalculado se mudou o início ou os serviços.
      // Assim, concluir um agendamento antigo não altera o horário caso a duração do serviço tenha mudado depois.
      let fim = atual.data_hora_fim;
      const remarcou = dados.data_hora_inicio !== undefined || dados.servicos !== undefined;
      if (remarcou) {
        let idsServicos = dados.servicos;
        if (!idsServicos) {
          const atuais = await agendamentoRepository.buscarServicos([id], trx);
          idsServicos = atuais.map((s) => s.id);
        }
        const minutos = await somarDuracao(idsServicos, trx);
        fim = await agendamentoRepository.calcularFim(inicio, minutos, trx);
      }

      if (status !== "Cancelado") {
        const ocupado = await agendamentoRepository.temConflito(idBarbeiro, inicio, fim, id, trx);
        if (ocupado) {
          throw new ErroNegocio("O barbeiro já tem um agendamento nesse horário", 409);
        }
      }

      await agendamentoRepository.update(
        id,
        { id_barbeiro: idBarbeiro, data_hora_inicio: inicio, data_hora_fim: fim, status },
        trx
      );

      if (dados.servicos) {
        await agendamentoRepository.removerServicos(id, trx);
        await agendamentoRepository.inserirServicos(id, dados.servicos, trx);
      }

      return buscarCompleto(id, trx);
    });
  },

  async delete(id: string) {
    return db.transaction(async (trx) => {
      await agendamentoRepository.removerServicos(id, trx);
      return agendamentoRepository.delete(id, trx); // quantas linhas foram apagadas
    });
  },
};

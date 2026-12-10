import { agendamentoRepository } from "../repositories/agendamento.repository.js";
import { servicoRepository } from "../repositories/servico.repository.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import {
  NovoAgendamento,
  AtualizarAgendamento,
} from "../types/agendamento.types.js";
import { ErroNegocio } from "../utils/helpers.js";

// Junta a lista de serviços em cada agendamento
async function anexarServicos(agendamentos: any[]) {
  if (agendamentos.length === 0) return [];

  const ids = agendamentos.map((a) => a.id);
  const servicos = await agendamentoRepository.buscarServicos(ids);

  return agendamentos.map((a) => ({
    ...a,
    servicos: servicos
      .filter((s) => s.id_agendamento === a.id)
      .map(({ id, nome, preco, tempo_duracao }) => ({
        id,
        nome,
        preco,
        tempo_duracao,
      })),
  }));
}

async function buscarCompleto(id: string) {
  const agendamento = await agendamentoRepository.findById(id);
  if (!agendamento) return undefined;
  const [completo] = await anexarServicos([agendamento]);
  return completo;
}

// Confere se todos os serviços existem e soma a duração em minutos
async function somarDuracao(ids: string[]) {
  const servicos = await servicoRepository.findByIds(ids);
  if (servicos.length !== ids.length) {
    throw new ErroNegocio("Um ou mais serviços não foram encontrados.");
  }
  return servicos.reduce((total, s) => total + Number(s.tempo_duracao), 0);
}

function validarBarbeiro(barbeiro: any) {
  if (!barbeiro || barbeiro.tipo_acesso !== "Barbeiro") {
    throw new ErroNegocio("id_barbeiro não corresponde a um barbeiro.");
  }
}

export const agendamentoService = {
  async create(dados: NovoAgendamento) {
    const barbeiro = await usuarioRepository.findById(dados.id_barbeiro);
    validarBarbeiro(barbeiro);

    const cliente = await usuarioRepository.findById(dados.id_cliente);
    if (!cliente || cliente.tipo_acesso !== "Cliente") {
      throw new ErroNegocio("id_cliente não corresponde a um cliente.");
    }

    const minutos = await somarDuracao(dados.servicos);
    const fim = await agendamentoRepository.calcularFim(
      dados.data_hora_inicio,
      minutos
    );

    const ocupado = await agendamentoRepository.temConflito(
      dados.id_barbeiro,
      dados.data_hora_inicio,
      fim,
      null
    );
    if (ocupado) {
      throw new ErroNegocio(
        "O barbeiro já tem um agendamento nesse horário.",
        409
      );
    }

    const agendamentoCriado = await agendamentoRepository.create({
      id_cliente: dados.id_cliente,
      id_barbeiro: dados.id_barbeiro,
      data_hora_inicio: dados.data_hora_inicio,
      data_hora_fim: fim,
      status: "Pendente",
    });

    await agendamentoRepository.inserirServicos(
      agendamentoCriado.id,
      dados.servicos
    );

    return buscarCompleto(agendamentoCriado.id);
  },

  async getAll() {
    const agendamentos = await agendamentoRepository.findAll();
    return anexarServicos(agendamentos);
  },

  getById(id: string) {
    return buscarCompleto(id);
  },

  // Serve para confirmar, cancelar ou reagendar
  async update(id: string, dados: AtualizarAgendamento) {
    const atual = await agendamentoRepository.findById(id);
    if (!atual) return undefined;

    const idBarbeiro = dados.id_barbeiro ?? atual.id_barbeiro;
    const inicio = dados.data_hora_inicio ?? atual.data_hora_inicio;
    const status = dados.status ?? atual.status;

    if (dados.id_barbeiro) {
      const barbeiro = await usuarioRepository.findById(dados.id_barbeiro);
      validarBarbeiro(barbeiro);
    }

    let fim = atual.data_hora_fim;
    const remarcou =
      dados.data_hora_inicio !== undefined || dados.servicos !== undefined;

    if (remarcou) {
      let idsServicos: string[];
      if (dados.servicos) {
        idsServicos = dados.servicos;
      } else {
        const atuais = await agendamentoRepository.buscarServicos([id]);
        idsServicos = atuais.map((s) => s.id);
      }

      const minutos = await somarDuracao(idsServicos);
      fim = await agendamentoRepository.calcularFim(inicio, minutos);
    }

    if (status !== "Cancelado") {
      const ocupado = await agendamentoRepository.temConflito(
        idBarbeiro,
        inicio,
        fim,
        id
      );
      if (ocupado) {
        throw new ErroNegocio(
          "O barbeiro já tem um agendamento nesse horário.",
          409
        );
      }
    }

    await agendamentoRepository.update(id, {
      id_barbeiro: idBarbeiro,
      data_hora_inicio: inicio,
      data_hora_fim: fim,
      status,
    });

    if (dados.servicos) {
      await agendamentoRepository.removerServicos(id);
      await agendamentoRepository.inserirServicos(id, dados.servicos);
    }

    return buscarCompleto(id);
  },

  async delete(id: string) {
    await agendamentoRepository.removerServicos(id);
    return agendamentoRepository.delete(id);
  },
};
import { Request, Response } from "express";
import { agendamentoService, NovoAgendamento, AlteracaoAgendamento } from "../service/agendamento.service";
import { UUID, tratarErro } from "../utils/helpers";

// Status conforme o Dicionário de Dados do documento de requisitos
const STATUS = ["Pendente", "Confirmado", "Cancelado", "Concluído"];

// Aceita "2026-12-08T10:00", "2026-12-08 10:00" ou com segundos
const DATA_HORA = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?$/;

function listaDeIdsValida(lista: any): boolean {
  return (
    Array.isArray(lista) &&
    lista.length > 0 &&
    lista.every((id) => typeof id === "string" && UUID.test(id)) &&
    new Set(lista).size === lista.length // sem serviços repetidos
  );
}

const ERRO_SERVICOS = "servicos deve ser uma lista com ao menos um id de serviço válido, sem repetir";

function validarCriacao(body: Record<string, any>): string | null {
  for (const campo of ["id_cliente", "id_barbeiro", "data_hora_inicio", "servicos"]) {
    if (body[campo] === undefined) return `O campo "${campo}" é obrigatório`;
  }
  if (typeof body.id_cliente !== "string" || !UUID.test(body.id_cliente)) return "id_cliente inválido";
  if (typeof body.id_barbeiro !== "string" || !UUID.test(body.id_barbeiro)) return "id_barbeiro inválido";
  if (typeof body.data_hora_inicio !== "string" || !DATA_HORA.test(body.data_hora_inicio)) {
    return 'data_hora_inicio deve estar no formato "AAAA-MM-DDTHH:MM"';
  }
  if (!listaDeIdsValida(body.servicos)) return ERRO_SERVICOS;
  return null;
}

function validarAlteracao(body: Record<string, any>): string | null {
  if (body.id_barbeiro !== undefined && (typeof body.id_barbeiro !== "string" || !UUID.test(body.id_barbeiro))) {
    return "id_barbeiro inválido";
  }
  if (
    body.data_hora_inicio !== undefined &&
    (typeof body.data_hora_inicio !== "string" || !DATA_HORA.test(body.data_hora_inicio))
  ) {
    return 'data_hora_inicio deve estar no formato "AAAA-MM-DDTHH:MM"';
  }
  if (body.servicos !== undefined && !listaDeIdsValida(body.servicos)) return ERRO_SERVICOS;
  if (body.status !== undefined && !STATUS.includes(body.status)) {
    return `status deve ser um destes: ${STATUS.join(", ")}`;
  }
  return null;
}

export const agendamentoController = {
  create: async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {}; // no Express 5, req.body é undefined quando não vem JSON
      const erro = validarCriacao(body);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      const dados: NovoAgendamento = {
        id_cliente: body.id_cliente,
        id_barbeiro: body.id_barbeiro,
        data_hora_inicio: body.data_hora_inicio,
        servicos: body.servicos,
      };

      const agendamento = await agendamentoService.create(dados);
      res.status(201).json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      res.json(await agendamentoService.getAll());
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  getById: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const { id } = req.params;
      if (!UUID.test(id)) {
        res.status(400).json({ erro: "ID inválido" });
        return;
      }

      const agendamento = await agendamentoService.getById(id);
      if (!agendamento) {
        res.status(404).json({ erro: "Agendamento não encontrado" });
        return;
      }
      res.json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  update: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const { id } = req.params;
      if (!UUID.test(id)) {
        res.status(400).json({ erro: "ID inválido" });
        return;
      }

      const body = req.body ?? {};
      const erro = validarAlteracao(body);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      // só esses campos podem ser alterados (o cliente de um agendamento não muda)
      const dados: AlteracaoAgendamento = {};
      for (const campo of ["id_barbeiro", "data_hora_inicio", "servicos", "status"] as const) {
        if (body[campo] !== undefined) (dados as Record<string, any>)[campo] = body[campo];
      }
      if (Object.keys(dados).length === 0) {
        res.status(400).json({ erro: "Envie ao menos um campo para atualizar" });
        return;
      }

      const agendamento = await agendamentoService.update(id, dados);
      if (!agendamento) {
        res.status(404).json({ erro: "Agendamento não encontrado" });
        return;
      }
      res.json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  delete: async (req: Request<{ id: string }>, res: Response) => {
    try {
      const { id } = req.params;
      if (!UUID.test(id)) {
        res.status(400).json({ erro: "ID inválido" });
        return;
      }

      const apagados = await agendamentoService.delete(id);
      if (apagados === 0) {
        res.status(404).json({ erro: "Agendamento não encontrado" });
        return;
      }
      res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

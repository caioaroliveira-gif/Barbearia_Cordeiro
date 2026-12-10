import { Request, Response } from "express";
import { agendamentoService } from "../service/agendamento.service.js";
import { tratarErro } from "../utils/helpers.js";

const STATUS_VALIDOS = ["Pendente", "Confirmado", "Cancelado", "Concluído"];

export const agendamentoController = {
  async create(req: Request, res: Response) {
    try {
      const { id_cliente, id_barbeiro, data_hora_inicio, servicos } = req.body;

      // Validação básica dos campos obrigatórios
      if (!id_cliente || !id_barbeiro || !data_hora_inicio) {
        return res.status(400).json({ erro: "Preencha cliente, barbeiro e data/hora." });
      }

      if (!Array.isArray(servicos) || servicos.length === 0) {
        return res.status(400).json({ erro: "Escolha pelo menos um serviço." });
      }

      const agendamento = await agendamentoService.create({
        id_cliente,
        id_barbeiro,
        data_hora_inicio,
        servicos,
      });

      return res.status(201).json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const lista = await agendamentoService.getAll();
      return res.json(lista);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const agendamento = await agendamentoService.getById(id);

      if (!agendamento) {
        return res.status(404).json({ erro: "Agendamento não encontrado." });
      }

      return res.json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const { id_barbeiro, data_hora_inicio, servicos, status } = req.body;

      // Se o status foi enviado, garante que é um dos 4 permitidos
      if (status && !STATUS_VALIDOS.includes(status)) {
        return res.status(400).json({
          erro: `Status inválido. Use: ${STATUS_VALIDOS.join(", ")}`,
        });
      }

      const agendamento = await agendamentoService.update(id, {
        id_barbeiro,
        data_hora_inicio,
        servicos,
        status,
      });

      if (!agendamento) {
        return res.status(404).json({ erro: "Agendamento não encontrado." });
      }

      return res.json(agendamento);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const apagados = await agendamentoService.delete(id);

      if (apagados === 0) {
        return res.status(404).json({ erro: "Agendamento não encontrado." });
      }

      return res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};
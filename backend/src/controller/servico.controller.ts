import { Request, Response } from "express";
import { servicoService } from "../service/servico.service.js";
import { tratarErro } from "../utils/helpers.js";

export const servicoController = {
  async create(req: Request, res: Response) {
    try {
      const { nome, descricao, preco, tempo_duracao } = req.body;

      if (!nome || preco === undefined || tempo_duracao === undefined) {
        return res.status(400).json({
          erro: "Nome, preço e tempo de duração são obrigatórios.",
        });
      }

      if (preco < 0) {
        return res.status(400).json({ erro: "O preço não pode ser negativo." });
      }

      if (tempo_duracao <= 0) {
        return res.status(400).json({
          erro: "O tempo de duração deve ser maior que 0 minutos.",
        });
      }

      const servico = await servicoService.create({
        nome: nome.trim(),
        descricao,
        preco,
        tempo_duracao,
      });

      return res.status(201).json(servico);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const lista = await servicoService.getAll();
      return res.json(lista);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const servico = await servicoService.getById(id);

      if (!servico) {
        return res.status(404).json({ erro: "Serviço não encontrado." });
      }

      return res.json(servico);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const { nome, descricao, preco, tempo_duracao } = req.body;

      if (preco !== undefined && preco < 0) {
        return res.status(400).json({ erro: "O preço não pode ser negativo." });
      }

      if (tempo_duracao !== undefined && tempo_duracao <= 0) {
        return res.status(400).json({
          erro: "O tempo de duração deve ser maior que 0 minutos.",
        });
      }

      const servico = await servicoService.update(id, {
        nome: nome ? nome.trim() : undefined,
        descricao,
        preco,
        tempo_duracao,
      });

      if (!servico) {
        return res.status(404).json({ erro: "Serviço não encontrado." });
      }

      return res.json(servico);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const apagados = await servicoService.delete(id);

      if (apagados === 0) {
        return res.status(404).json({ erro: "Serviço não encontrado." });
      }

      return res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};
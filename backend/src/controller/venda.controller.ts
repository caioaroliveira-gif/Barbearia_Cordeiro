import { Request, Response } from "express";
import { vendaService } from "../service/venda.service.js";
import { tratarErro } from "../utils/helpers.js";

export const vendaController = {
  async create(req: Request, res: Response) {
    try {
      const { id_cliente, itens } = req.body;

      if (!id_cliente) {
        return res.status(400).json({ erro: "O cliente é obrigatório." });
      }

      if (!Array.isArray(itens) || itens.length === 0) {
        return res
          .status(400)
          .json({ erro: "Adicione pelo menos um produto à venda." });
      }

      for (const item of itens) {
        if (!item.id_produto || !item.quantidade || item.quantidade <= 0) {
          return res.status(400).json({
            erro: "Cada item precisa de um produto e quantidade maior que 0.",
          });
        }
      }

      const venda = await vendaService.create({ id_cliente, itens });
      return res.status(201).json(venda);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const lista = await vendaService.getAll();
      return res.json(lista);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const venda = await vendaService.getById(id);

      if (!venda) {
        return res.status(404).json({ erro: "Venda não encontrada." });
      }

      return res.json(venda);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const apagadas = await vendaService.delete(id);

      if (apagadas === 0) {
        return res.status(404).json({ erro: "Venda não encontrada." });
      }

      return res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

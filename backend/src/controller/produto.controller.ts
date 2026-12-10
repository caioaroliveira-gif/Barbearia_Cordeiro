import { Request, Response } from "express";
import { produtoService } from "../service/produto.service.js";
import { tratarErro } from "../utils/helpers.js";

export const produtoController = {
  async create(req: Request, res: Response) {
    try {
      const { nome, preco, quantidade_estoque, estoque_minimo } = req.body;

      if (!nome || preco === undefined) {
        return res.status(400).json({ erro: "Nome e preço são obrigatórios." });
      }

      if (preco < 0 || quantidade_estoque < 0 || estoque_minimo < 0) {
        return res.status(400).json({ erro: "Preço e estoque não podem ser negativos." });
      }

      const produto = await produtoService.create({
        nome: nome.trim(),
        preco,
        quantidade_estoque,
        estoque_minimo,
      });

      return res.status(201).json(produto);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const lista = await produtoService.getAll();
      return res.json(lista);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const produto = await produtoService.getById(id);

      if (!produto) {
        return res.status(404).json({ erro: "Produto não encontrado." });
      }

      return res.json(produto);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const { nome, preco, quantidade_estoque, estoque_minimo } = req.body;

      if (preco < 0 || quantidade_estoque < 0 || estoque_minimo < 0) {
        return res.status(400).json({ erro: "Preço e estoque não podem ser negativos." });
      }

      const produto = await produtoService.update(id, {
        nome: nome ? nome.trim() : undefined,
        preco,
        quantidade_estoque,
        estoque_minimo,
      });

      if (!produto) {
        return res.status(404).json({ erro: "Produto não encontrado." });
      }

      return res.json(produto);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const apagados = await produtoService.delete(id);

      if (apagados === 0) {
        return res.status(404).json({ erro: "Produto não encontrado." });
      }

      return res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};
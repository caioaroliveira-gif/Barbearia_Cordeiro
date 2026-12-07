import { Request, Response } from "express";
import { vendaService, NovaVenda } from "../service/venda.service";
import { UUID, ehInteiro, tratarErro } from "../utils/helpers";

function validarCriacao(body: Record<string, any>): string | null {
  if (body.id_cliente === undefined) return 'O campo "id_cliente" é obrigatório';
  if (typeof body.id_cliente !== "string" || !UUID.test(body.id_cliente)) return "id_cliente inválido";

  if (!Array.isArray(body.itens) || body.itens.length === 0) {
    return "itens deve ser uma lista com ao menos um produto";
  }

  const vistos = new Set<string>();
  for (const item of body.itens) {
    if (item === null || typeof item !== "object") return "Cada item deve ter id_produto e quantidade";
    if (typeof item.id_produto !== "string" || !UUID.test(item.id_produto)) return "id_produto inválido em itens";
    if (!ehInteiro(item.quantidade, 1)) return "quantidade deve ser um número inteiro maior que 0";
    if (vistos.has(item.id_produto)) return "Não repita o mesmo produto em itens; some as quantidades";
    vistos.add(item.id_produto);
  }

  return null;
}

export const vendaController = {
  create: async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {}; // no Express 5, req.body é undefined quando não vem JSON
      const erro = validarCriacao(body);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      const dados: NovaVenda = {
        id_cliente: body.id_cliente,
        itens: body.itens.map((i: any) => ({ id_produto: i.id_produto, quantidade: i.quantidade })),
      };

      const venda = await vendaService.create(dados);
      res.status(201).json(venda);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      res.json(await vendaService.getAll());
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

      const venda = await vendaService.getById(id);
      if (!venda) {
        res.status(404).json({ erro: "Venda não encontrada" });
        return;
      }
      res.json(venda);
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

      const apagadas = await vendaService.delete(id);
      if (apagadas === 0) {
        res.status(404).json({ erro: "Venda não encontrada" });
        return;
      }
      res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

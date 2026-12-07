import { Request, Response } from "express";
import { produtoService } from "../service/produto.service";
import { ProdutoDados } from "../repositories/produto.repository";
import { UUID, ehInteiro, ehPreco, tratarErro } from "../utils/helpers";

const CAMPOS = ["nome", "preco", "quantidade_estoque", "estoque_minimo"];

// Devolve a mensagem de erro ou null se estiver ok. parcial = true no PATCH.
function validar(body: Record<string, any>, parcial: boolean): string | null {
  if (!parcial) {
    for (const campo of ["nome", "preco"]) {
      if (body[campo] === undefined) return `O campo "${campo}" é obrigatório`;
    }
  }

  if (body.nome !== undefined) {
    if (typeof body.nome !== "string" || body.nome.trim() === "") {
      return 'O campo "nome" deve ser um texto preenchido';
    }
    if (body.nome.length > 255) return 'O campo "nome" deve ter no máximo 255 caracteres';
  }

  if (body.preco !== undefined && !ehPreco(body.preco)) {
    return "preco deve ser um número maior ou igual a 0";
  }

  for (const campo of ["quantidade_estoque", "estoque_minimo"]) {
    if (body[campo] !== undefined && !ehInteiro(body[campo], 0)) {
      return `${campo} deve ser um número inteiro maior ou igual a 0`;
    }
  }

  return null;
}

// Pega só os campos que existem na tabela (ignora o resto, inclusive "id")
function pegarCampos(body: Record<string, any>): Partial<ProdutoDados> {
  const dados: Record<string, any> = {};
  for (const campo of CAMPOS) {
    if (body[campo] !== undefined) dados[campo] = body[campo];
  }
  if (dados.nome) dados.nome = dados.nome.trim();
  return dados;
}

export const produtoController = {
  create: async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const erro = validar(body, false);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      const produto = await produtoService.create(pegarCampos(body) as ProdutoDados);
      res.status(201).json(produto);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      res.json(await produtoService.getAll());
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

      const produto = await produtoService.getById(id);
      if (!produto) {
        res.status(404).json({ erro: "Produto não encontrado" });
        return;
      }
      res.json(produto);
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
      const erro = validar(body, true);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      const dados = pegarCampos(body);
      if (Object.keys(dados).length === 0) {
        res.status(400).json({ erro: "Envie ao menos um campo para atualizar" });
        return;
      }

      const produto = await produtoService.update(id, dados);
      if (!produto) {
        res.status(404).json({ erro: "Produto não encontrado" });
        return;
      }
      res.json(produto);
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

      const apagados = await produtoService.delete(id);
      if (apagados === 0) {
        res.status(404).json({ erro: "Produto não encontrado" });
        return;
      }
      res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

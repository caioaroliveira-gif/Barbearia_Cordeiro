import { Request, Response } from "express";
import { servicoService } from "../service/servico.service";
import { ServicoDados } from "../repositories/servico.repository";
import { UUID, ehInteiro, ehPreco, tratarErro } from "../utils/helpers";

const CAMPOS = ["nome", "descricao", "preco", "tempo_duracao"];

// Devolve a mensagem de erro ou null se estiver ok. parcial = true no PATCH.
function validar(body: Record<string, any>, parcial: boolean): string | null {
  if (!parcial) {
    for (const campo of ["nome", "preco", "tempo_duracao"]) {
      if (body[campo] === undefined) return `O campo "${campo}" é obrigatório`;
    }
  }

  if (body.nome !== undefined) {
    if (typeof body.nome !== "string" || body.nome.trim() === "") {
      return 'O campo "nome" deve ser um texto preenchido';
    }
    if (body.nome.length > 255) return 'O campo "nome" deve ter no máximo 255 caracteres';
  }

  if (body.descricao != null && typeof body.descricao !== "string") {
    return 'O campo "descricao" deve ser um texto';
  }

  if (body.preco !== undefined && !ehPreco(body.preco)) {
    return "preco deve ser um número maior ou igual a 0";
  }

  if (body.tempo_duracao !== undefined && !ehInteiro(body.tempo_duracao, 1)) {
    return "tempo_duracao deve ser um número inteiro de minutos, maior que 0";
  }

  return null;
}

// Pega só os campos que existem na tabela (ignora o resto, inclusive "id")
function pegarCampos(body: Record<string, any>): Partial<ServicoDados> {
  const dados: Record<string, any> = {};
  for (const campo of CAMPOS) {
    if (body[campo] !== undefined) dados[campo] = body[campo];
  }
  if (dados.nome) dados.nome = dados.nome.trim();
  return dados;
}

export const servicoController = {
  create: async (req: Request, res: Response) => {
    try {
      const body = req.body ?? {}; // no Express 5, req.body é undefined quando não vem JSON
      const erro = validar(body, false);
      if (erro) {
        res.status(400).json({ erro });
        return;
      }

      const servico = await servicoService.create(pegarCampos(body) as ServicoDados);
      res.status(201).json(servico);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      res.json(await servicoService.getAll());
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

      const servico = await servicoService.getById(id);
      if (!servico) {
        res.status(404).json({ erro: "Serviço não encontrado" });
        return;
      }
      res.json(servico);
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

      const servico = await servicoService.update(id, dados);
      if (!servico) {
        res.status(404).json({ erro: "Serviço não encontrado" });
        return;
      }
      res.json(servico);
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

      const apagados = await servicoService.delete(id);
      if (apagados === 0) {
        res.status(404).json({ erro: "Serviço não encontrado" });
        return;
      }
      res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

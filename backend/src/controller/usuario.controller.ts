import { Request, Response } from "express";
import { usuarioService } from "../service/usuario.service.js";
import { tratarErro } from "../utils/helpers.js";

export const usuarioController = {
  async create(req: Request, res: Response) {
    try {
      const {
        nome,
        email,
        senha,
        tipo_acesso,
        telefone,
        horario_expediente,
        dias_folga,
      } = req.body ?? {};

      if (!nome || !email || !senha || !tipo_acesso) {
        return res.status(400).json({
          erro: "Nome, e-mail, senha e tipo_acesso são obrigatórios.",
        });
      }

      if (
        tipo_acesso !== "Cliente" &&
        tipo_acesso !== "Barbeiro" &&
        tipo_acesso !== "Administrador"
      ) {
        return res.status(400).json({
          erro: "tipo_acesso deve ser Cliente, Barbeiro ou Administrador.",
        });
      }

      const jaExiste = await usuarioService.getByEmail(email);
      if (jaExiste) {
        return res
          .status(409)
          .json({ erro: "Este e-mail já está cadastrado." });
      }

      const usuario = await usuarioService.create({
        nome,
        email,
        senha,
        tipo_acesso,
        telefone,
        horario_expediente,
        dias_folga,
      });

      return res.status(201).json(usuario);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, senha } = req.body ?? {};

      if (!email || !senha) {
        return res
          .status(400)
          .json({ erro: "E-mail e senha são obrigatórios." });
      }

      const resultado = await usuarioService.login({ email, senha });

      if (!resultado) {
        return res.status(401).json({ erro: "E-mail ou senha inválidos." });
      }

      return res.json(resultado);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getAll(req: Request, res: Response) {
    try {
      const tipo_acesso = req.query.tipo_acesso as string | undefined;
      const lista = await usuarioService.getAll(tipo_acesso);
      return res.json(lista);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const usuario = await usuarioService.getById(id);

      if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      return res.json(usuario);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async update(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const usuario = await usuarioService.update(id, req.body ?? {});

      if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      return res.json(usuario);
    } catch (e: any) {
      tratarErro(e, res);
    }
  },

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;
      const apagados = await usuarioService.delete(id);

      if (apagados === 0) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
      }

      return res.status(204).send();
    } catch (e: any) {
      tratarErro(e, res);
    }
  },
};

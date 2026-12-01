import { type Request, type Response } from "express";
import type { CriarUsuario } from "../types/usuario";
import { usuarioService } from "../service/usuario.service";

class UsuarioController {
  async create(req: Request<CriarUsuario>, res: Response) {
    try {
      const usuario = await usuarioService.create(req.body);
      return res.json(usuario);
    } catch (error) {
      console.error(error);
      return res.json({ message: "Error interno do servidor" });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const usuarios = await usuarioService.getAll();
      return res.json(usuarios);
    } catch (error) {
      console.error(error);
      return res.json({ message: "Erro interno do servidor" });
    }
  }

  async getById(req: Request<{ id: string }>, res: Response) {
    try {
      const usuario = await usuarioService.getById(req.params.id);
      return res.json(usuario);
    } catch (error) {
      console.error(error);
      return res.json({ message: "Erro interno do servidor" });
    }
  }

  async update(req: Request<{ id: string }, CriarUsuario>, res: Response) {
    try {
      const usuarioAtualizado = await usuarioService.update(
        req.params.id,
        req.body,
      );
      return res.json(usuarioAtualizado);
    } catch (error) {
      console.error(error);
      return res.json({ message: "Erro Interno do servido" });
    }
  }

  async delete(req: Request<{ id: string }>, res: Response) {
    try {
      const usuarioDeletado = await usuarioService.delete(req.params.id);
      return res.json(usuarioDeletado);
    } catch (error) {
      console.error(error);
      return res.json({ message: "Erro interno do servidor" });
    }
  }
}
export const usuarioController = new UsuarioController();

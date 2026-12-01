import {type Request, type Response} from "express";
import type { CriarUsuario } from "../types/usuario";
import { usuarioService } from "../service/usuario.service";

class UsuarioController {
    
    async create(req:Request<CriarUsuario>, res: Response) {
        try {
            const usuario = await usuarioService.create(req.body)
            return res.json(usuario)
        } catch (error) {
            console.error(error);
            return res.json({message: "Error interno do servidor"})
        }
    }
}
export const usuarioController = new UsuarioController()
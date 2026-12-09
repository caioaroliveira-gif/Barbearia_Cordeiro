import { Router } from "express";
import { usuarioController } from "../controller/usuario.controller.js";

export const usuarioRouter = Router();

usuarioRouter.post("/", usuarioController.create);
usuarioRouter.get("/", usuarioController.getAll);
usuarioRouter.get("/:id", usuarioController.getById);
usuarioRouter.patch("/:id", usuarioController.update);
usuarioRouter.delete("/:id", usuarioController.delete);

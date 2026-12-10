import { Router } from "express";
import { usuarioController } from "../controller/usuario.controller.js";
import { ensureAuth, ensureRole } from "../middleware/authmiddleware.js";

export const usuarioRouter = Router();

// Rotas públicas (cadastro e login)
usuarioRouter.post("/", usuarioController.create);
usuarioRouter.post("/login", usuarioController.login);

// Rotas protegidas
usuarioRouter.get("/", ensureAuth, usuarioController.getAll);
usuarioRouter.get("/:id", ensureAuth, usuarioController.getById);
usuarioRouter.patch("/:id", ensureAuth, usuarioController.update);
usuarioRouter.delete(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador"]),
  usuarioController.delete
);
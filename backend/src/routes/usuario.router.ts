import { Router } from "express";
import { usuarioController } from "../controller/usuario.controller.js";
import { ensureAuth, ensureRole } from "../middleware/authmiddleware.js";

export const usuarioRouter = Router();

// Rotas públicas (cadastro de cliente e login)
usuarioRouter.post("/", usuarioController.create);
usuarioRouter.post("/login", usuarioController.login);

// Cadastro de barbeiro restrito ao Administrador
usuarioRouter.post(
  "/barbeiros",
  ensureAuth,
  ensureRole(["Administrador"]),
  usuarioController.createBarbeiro,
);

// Rotas protegidas
usuarioRouter.get("/", ensureAuth, usuarioController.getAll);
usuarioRouter.get("/:id", ensureAuth, usuarioController.getById);
usuarioRouter.patch(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador"]),
  usuarioController.update,
);
usuarioRouter.delete(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador"]),
  usuarioController.delete,
);

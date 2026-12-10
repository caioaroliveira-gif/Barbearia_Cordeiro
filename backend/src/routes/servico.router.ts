import { Router } from "express";
import { servicoController } from "../controller/servico.controller.js";
import { ensureAuth, ensureRole } from "../middleware/authmiddleware.js";
export const servicoRouter = Router();

servicoRouter.get("/", ensureAuth, servicoController.getAll);
servicoRouter.get("/:id", ensureAuth, servicoController.getById);

servicoRouter.post(
  "/",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  servicoController.create
);
servicoRouter.patch(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  servicoController.update
);
servicoRouter.delete(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  servicoController.delete
);
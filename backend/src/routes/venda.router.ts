import { Router } from "express";
import { vendaController } from "../controller/venda.controller.js";
import { ensureAuth, ensureRole } from "../middleware/authmiddleware.js";
export const vendaRouter = Router();

vendaRouter.post(
  "/",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  vendaController.create
);
vendaRouter.get(
  "/",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  vendaController.getAll
);
vendaRouter.get(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  vendaController.getById
);
vendaRouter.delete(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador", "Barbeiro"]),
  vendaController.delete
);
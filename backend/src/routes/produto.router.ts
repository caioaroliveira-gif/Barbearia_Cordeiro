import { Router } from "express";
import { produtoController } from "../controller/produto.controller.js";
import { ensureAuth, ensureRole } from "../middleware/authmiddleware.js";

export const produtoRouter = Router();

produtoRouter.get("/", ensureAuth, produtoController.getAll);
produtoRouter.get("/:id", ensureAuth, produtoController.getById);

produtoRouter.post(
  "/",
  ensureAuth,
  ensureRole(["Administrador"]),
  produtoController.create,
);
produtoRouter.patch(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador"]),
  produtoController.update,
);
produtoRouter.delete(
  "/:id",
  ensureAuth,
  ensureRole(["Administrador"]),
  produtoController.delete,
);

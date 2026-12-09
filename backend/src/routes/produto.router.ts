import { Router } from "express";
import { produtoController } from "../controller/produto.controller.js";

export const produtoRouter = Router();

produtoRouter.post("/", produtoController.create);
produtoRouter.get("/", produtoController.getAll);
produtoRouter.get("/:id", produtoController.getById);
produtoRouter.patch("/:id", produtoController.update);
produtoRouter.delete("/:id", produtoController.delete);

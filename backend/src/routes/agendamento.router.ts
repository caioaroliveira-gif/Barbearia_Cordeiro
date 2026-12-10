import { Router } from "express";
import { agendamentoController } from "../controller/agendamento.controller.js";
import { ensureAuth } from "../middleware/authmiddleware.js";
export const agendamentoRouter = Router();

agendamentoRouter.post("/", ensureAuth, agendamentoController.create);
agendamentoRouter.get("/", ensureAuth, agendamentoController.getAll);
agendamentoRouter.get("/:id", ensureAuth, agendamentoController.getById);
agendamentoRouter.patch("/:id", ensureAuth, agendamentoController.update);
agendamentoRouter.delete("/:id", ensureAuth, agendamentoController.delete);
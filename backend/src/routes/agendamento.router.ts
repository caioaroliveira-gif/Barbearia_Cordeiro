import { Router } from "express";
import { agendamentoController } from "../controller/agendamento.controller.js";

export const agendamentoRouter = Router();

agendamentoRouter.post("/", agendamentoController.create);
agendamentoRouter.get("/", agendamentoController.getAll);
agendamentoRouter.get("/:id", agendamentoController.getById);
agendamentoRouter.patch("/:id", agendamentoController.update);
agendamentoRouter.delete("/:id", agendamentoController.delete);

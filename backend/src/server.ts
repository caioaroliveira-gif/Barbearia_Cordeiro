import "dotenv/config";
import express from "express";
import cors from "cors";

import { usuarioRouter } from "./routes/usuario.router.js";
import { servicoRouter } from "./routes/servico.router.js";
import { produtoRouter } from "./routes/produto.router.js";
import { agendamentoRouter } from "./routes/agendamento.router.js";
import { vendaRouter } from "./routes/venda.router.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/usuarios", usuarioRouter);
app.use("/servicos", servicoRouter);
app.use("/produtos", produtoRouter);
app.use("/agendamentos", agendamentoRouter);
app.use("/vendas", vendaRouter);

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});
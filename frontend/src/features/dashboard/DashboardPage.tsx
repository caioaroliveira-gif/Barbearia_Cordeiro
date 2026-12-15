import { useState } from "react";
import { Link } from "react-router";
import { TbCalendar, TbClock, TbPackage, TbShoppingBag } from "react-icons/tb";
import { formatarMoeda } from "../../lib/formatters";
import { useAuth } from "../auth/AuthContext";
import { useUsuarios } from "../auth/auth.api";
import { useServicos } from "../servicos/servicos.api";
import { useProdutos } from "../produtos/produtos.api";
import { useAgendamentos } from "../agendamentos/agendamentos.api";
import { useVendas } from "../vendas/vendas.api";
import { AbaHorarios } from "./components/AbaHorarios";
import { AbaEstoque } from "./components/AbaEstoque";
import { AbaVendas } from "./components/AbaVendas";

type AbaDashboard = "horarios" | "estoque" | "vendas";

export function DashboardPage() {
  const { usuario } = useAuth();
  const ehAdmin = usuario?.tipo_acesso === "Administrador";
  const ehEquipe = ehAdmin || usuario?.tipo_acesso === "Barbeiro";

  const [aba, setAba] = useState<AbaDashboard>("horarios");

  const usuariosQuery = useUsuarios();
  const servicosQuery = useServicos();
  const produtosQuery = useProdutos();
  const agendamentosQuery = useAgendamentos();
  const vendasQuery = useVendas(ehEquipe);

  const usuarios = usuariosQuery.data ?? [];
  const servicos = servicosQuery.data ?? [];
  const produtos = produtosQuery.data ?? [];
  const vendas = vendasQuery.data ?? [];

  const clientes = usuarios.filter((u) => u.tipo_acesso === "Cliente");
  const barbeiros = usuarios.filter((u) => u.tipo_acesso === "Barbeiro");
  const nomeUsuarioPorId = new Map(usuarios.map((u) => [u.id, u.nome]));

  const todosAgendamentos = agendamentosQuery.data ?? [];
  const agendamentosVisiveis = ehEquipe
    ? todosAgendamentos
    : todosAgendamentos.filter((a) => a.id_cliente === usuario?.id);

  const agendamentosAtivos = agendamentosVisiveis.filter(
    (a) => a.status !== "Cancelado"
  ).length;
  const estoqueBaixo = produtos.filter(
    (p) => Number(p.quantidade_estoque) <= Number(p.estoque_minimo)
  ).length;
  const totalVendas = vendas.reduce((acc, v) => acc + Number(v.valor_total), 0);

  const tabClass = (selecionada: boolean) =>
    `inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
      selecionada
        ? "bg-brass text-ink"
        : "bg-wood text-paper/80 border border-white/10 hover:border-brass/40"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-paper">Dashboard</h1>
          <p className="text-sm text-paper/60 mt-1">
            Acompanhe horários, estoque de produtos
            {ehEquipe ? " e vendas da barbearia" : " disponíveis"}.
          </p>
        </div>

        {ehAdmin && (
          <Link
            to="/admin"
            className="inline-flex items-center justify-center rounded-sm bg-wood border border-white/15 hover:border-brass px-4 py-2 text-sm font-medium text-paper transition-colors"
          >
            Painel Administrativo
          </Link>
        )}
      </div>

      {/* Resumo */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          ehEquipe ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        <div className="rounded-sm bg-wood border border-white/10 border-l-2 border-l-brass p-5">
          <div className="flex items-center justify-between text-paper/60 text-sm">
            <span>{ehEquipe ? "Agendamentos ativos" : "Meus agendamentos"}</span>
            <TbCalendar size={18} className="text-brass" />
          </div>
          <p className="font-display text-2xl text-paper mt-2">
            {agendamentosAtivos}
          </p>
        </div>

        <div className="rounded-sm bg-wood border border-white/10 border-l-2 border-l-brass p-5">
          <div className="flex items-center justify-between text-paper/60 text-sm">
            <span>Estoque baixo</span>
            <TbPackage size={18} className="text-brass" />
          </div>
          <p className="font-display text-2xl text-paper mt-2">
            {estoqueBaixo}{" "}
            <span className="font-body text-sm text-paper/60">
              de {produtos.length}
            </span>
          </p>
        </div>

        {ehEquipe && (
          <div className="rounded-sm bg-wood border border-white/10 border-l-2 border-l-brass p-5">
            <div className="flex items-center justify-between text-paper/60 text-sm">
              <span>Vendas ({vendas.length})</span>
              <TbShoppingBag size={18} className="text-brass" />
            </div>
            <p className="font-display text-2xl text-paper mt-2">
              {formatarMoeda(totalVendas)}
            </p>
          </div>
        )}
      </div>

      {/* Abas */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setAba("horarios")}
          className={tabClass(aba === "horarios")}
        >
          <TbClock size={16} />
          Horários ({agendamentosVisiveis.length})
        </button>

        {ehAdmin && (
        <button
          type="button"
          onClick={() => setAba("estoque")}
          className={tabClass(aba === "estoque")}
        >
          <TbPackage size={16} />
          Estoque ({produtos.length})
        </button>
        )}

        {ehEquipe && (
          <button
            type="button"
            onClick={() => setAba("vendas")}
            className={tabClass(aba === "vendas")}
          >
            <TbShoppingBag size={16} />
            Vendas ({vendas.length})
          </button>
        )}
      </div>

      {aba === "horarios" && (
        <AbaHorarios
          usuarioAtual={usuario}
          ehEquipe={ehEquipe}
          agendamentos={agendamentosVisiveis}
          carregando={agendamentosQuery.isLoading}
          clientes={clientes}
          barbeiros={barbeiros}
          servicos={servicos}
          nomeUsuarioPorId={nomeUsuarioPorId}
        />
      )}

      {aba === "estoque" && (
        <AbaEstoque
          produtos={produtos}
          carregando={produtosQuery.isLoading}
          ehAdmin={ehAdmin}
        />
      )}

      {aba === "vendas" && ehEquipe && (
        <AbaVendas
          vendas={vendas}
          carregando={vendasQuery.isLoading}
          clientes={clientes}
          produtos={produtos}
          nomeUsuarioPorId={nomeUsuarioPorId}
        />
      )}
    </div>
  );
}
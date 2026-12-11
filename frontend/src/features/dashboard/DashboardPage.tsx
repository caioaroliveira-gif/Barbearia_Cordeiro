import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import {
  FiAlertTriangle,
  FiCalendar,
  FiCheck,
  FiClock,
  FiPackage,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { extrairMensagemErro } from "../../lib/api";
import { useAuth } from "../auth/AuthContext";
import { useUsuarios } from "../auth/auth.api";
import { useServicos } from "../servicos/servicos.api";
import { useProdutos } from "../produtos/produtos.api";
import {
  useAgendamentos,
  useAtualizarAgendamento,
  useCriarAgendamento,
  useExcluirAgendamento,
} from "../agendamentos/agendamentos.api";
import type { StatusAgendamento } from "../agendamentos/agendamento.types";
import {
  useCriarVenda,
  useExcluirVenda,
  useVendas,
} from "../vendas/vendas.api";
import type { ItemVendaInput } from "../vendas/venda.types";

type AbaDashboard = "horarios" | "estoque" | "vendas";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarMoeda(valor: number | string) {
  return formatadorMoeda.format(Number(valor) || 0);
}

function formatarDataHora(iso: string) {
  const [data, hora] = iso.split("T");
  if (!data || !hora) return iso;
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano} às ${hora.slice(0, 5)}`;
}

function extrairHora(iso: string) {
  const [, hora] = iso.split("T");
  return hora ? hora.slice(0, 5) : iso;
}

const COR_STATUS: Record<StatusAgendamento, string> = {
  Pendente: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Confirmado: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Concluído: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Cancelado: "bg-red-500/15 text-red-300 border-red-500/30",
};

export function DashboardPage() {
  const { usuario } = useAuth();
  const ehEquipe =
    usuario?.tipo_acesso === "Administrador" ||
    usuario?.tipo_acesso === "Barbeiro";

  const [aba, setAba] = useState<AbaDashboard>("horarios");

  // Queries principais
  const usuariosQuery = useUsuarios();
  const servicosQuery = useServicos();
  const produtosQuery = useProdutos();
  const agendamentosQuery = useAgendamentos();
  const vendasQuery = useVendas(ehEquipe);

  // Mutations
  const criarAgendamento = useCriarAgendamento();
  const atualizarAgendamento = useAtualizarAgendamento();
  const excluirAgendamento = useExcluirAgendamento();
  const criarVenda = useCriarVenda();
  const excluirVenda = useExcluirVenda();

  // Estado do formulário de novo agendamento
  const [idClienteAgendamento, setIdClienteAgendamento] = useState("");
  const [idBarbeiro, setIdBarbeiro] = useState("");
  const [dataHoraInicio, setDataHoraInicio] = useState("");
  const [servicosSelecionados, setServicosSelecionados] = useState<string[]>(
    []
  );
  const [erroAgendamento, setErroAgendamento] = useState<string | null>(null);

  // Estado do formulário de nova venda
  const [idClienteVenda, setIdClienteVenda] = useState("");
  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [quantidadeSelecionada, setQuantidadeSelecionada] = useState(1);
  const [itensVenda, setItensVenda] = useState<ItemVendaInput[]>([]);
  const [erroVenda, setErroVenda] = useState<string | null>(null);

  const usuarios = usuariosQuery.data ?? [];
  const servicos = servicosQuery.data ?? [];
  const produtos = produtosQuery.data ?? [];
  const vendas = vendasQuery.data ?? [];

  const clientes = usuarios.filter((u) => u.tipo_acesso === "Cliente");
  const barbeiros = usuarios.filter((u) => u.tipo_acesso === "Barbeiro");

  const todosAgendamentos = agendamentosQuery.data ?? [];
  const agendamentosVisiveis = ehEquipe
    ? todosAgendamentos
    : todosAgendamentos.filter((a) => a.id_cliente === usuario?.id);

  // Mapas para exibir nomes em vez de UUIDs
  const nomeUsuarioPorId = new Map(usuarios.map((u) => [u.id, u.nome]));
  const produtoPorId = new Map(produtos.map((p) => [p.id, p]));

  // Indicadores do topo
  const agendamentosAtivos = agendamentosVisiveis.filter(
    (a) => a.status !== "Cancelado"
  ).length;
  const produtosEstoqueBaixo = produtos.filter(
    (p) => Number(p.quantidade_estoque) <= Number(p.estoque_minimo)
  ).length;
  const totalVendasValor = vendas.reduce(
    (acc, v) => acc + Number(v.valor_total),
    0
  );

  // Serviços selecionados no formulário de agendamento
  const duracaoEstimada = servicos
    .filter((s) => servicosSelecionados.includes(s.id))
    .reduce((acc, s) => acc + Number(s.tempo_duracao), 0);

  const precoEstimadoAgendamento = servicos
    .filter((s) => servicosSelecionados.includes(s.id))
    .reduce((acc, s) => acc + Number(s.preco), 0);

  function alternarServico(id: string) {
    setServicosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleCriarAgendamento(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroAgendamento(null);

    const idClienteFinal = ehEquipe ? idClienteAgendamento : usuario?.id ?? "";
    if (!idClienteFinal) {
      setErroAgendamento("Selecione um cliente.");
      return;
    }
    if (!idBarbeiro) {
      setErroAgendamento("Selecione um barbeiro.");
      return;
    }
    if (!dataHoraInicio) {
      setErroAgendamento("Informe a data e o horário de início.");
      return;
    }
    if (servicosSelecionados.length === 0) {
      setErroAgendamento("Selecione pelo menos um serviço.");
      return;
    }

    const dataNormalizada =
      dataHoraInicio.length === 16 ? `${dataHoraInicio}:00` : dataHoraInicio;

    criarAgendamento.mutate(
      {
        id_cliente: idClienteFinal,
        id_barbeiro: idBarbeiro,
        data_hora_inicio: dataNormalizada,
        servicos: servicosSelecionados,
      },
      {
        onSuccess: () => {
          setIdClienteAgendamento("");
          setIdBarbeiro("");
          setDataHoraInicio("");
          setServicosSelecionados([]);
        },
        onError: (err) => {
          setErroAgendamento(extrairMensagemErro(err));
        },
      }
    );
  }

  function handleAlterarStatus(id: string, status: StatusAgendamento) {
    atualizarAgendamento.mutate({ id, dados: { status } });
  }

  function handleAdicionarItemVenda() {
    setErroVenda(null);
    if (!produtoSelecionado) {
      setErroVenda("Selecione um produto para adicionar.");
      return;
    }
    if (quantidadeSelecionada < 1) {
      setErroVenda("A quantidade deve ser pelo menos 1.");
      return;
    }

    setItensVenda((prev) => {
      const existente = prev.find((i) => i.id_produto === produtoSelecionado);
      if (existente) {
        return prev.map((i) =>
          i.id_produto === produtoSelecionado
            ? { ...i, quantidade: i.quantidade + quantidadeSelecionada }
            : i
        );
      }
      return [
        ...prev,
        { id_produto: produtoSelecionado, quantidade: quantidadeSelecionada },
      ];
    });

    setProdutoSelecionado("");
    setQuantidadeSelecionada(1);
  }

  function handleRemoverItemVenda(idProduto: string) {
    setItensVenda((prev) => prev.filter((i) => i.id_produto !== idProduto));
  }

  const totalCarrinhoVenda = itensVenda.reduce((acc, item) => {
    const prod = produtoPorId.get(item.id_produto);
    return acc + (prod ? Number(prod.preco) * item.quantidade : 0);
  }, 0);

  function handleCriarVenda(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroVenda(null);

    if (!idClienteVenda) {
      setErroVenda("Selecione o cliente da venda.");
      return;
    }
    if (itensVenda.length === 0) {
      setErroVenda("Adicione pelo menos um produto à venda.");
      return;
    }

    criarVenda.mutate(
      {
        id_cliente: idClienteVenda,
        itens: itensVenda,
      },
      {
        onSuccess: () => {
          setIdClienteVenda("");
          setItensVenda([]);
        },
        onError: (err) => {
          setErroVenda(extrairMensagemErro(err));
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-400">
            Acompanhe horários, estoque de produtos
            {ehEquipe ? " e vendas da barbearia" : " disponíveis"}.
          </p>
        </div>

        {ehEquipe && (
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 px-4 py-2 text-sm font-medium text-zinc-200 transition"
          >
            Gerenciar catálogo e escalas
          </Link>
        )}
      </div>

      {/* Cards de resumo */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          ehEquipe ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-sm">
            <span>
              {ehEquipe ? "Agendamentos ativos" : "Meus agendamentos ativos"}
            </span>
            <FiCalendar className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold mt-2">{agendamentosAtivos}</p>
        </div>

        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
          <div className="flex items-center justify-between text-zinc-400 text-sm">
            <span>Produtos em estoque baixo</span>
            <FiPackage className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold mt-2">
            {produtosEstoqueBaixo}{" "}
            <span className="text-sm font-normal text-zinc-400">
              de {produtos.length}
            </span>
          </p>
        </div>

        {ehEquipe && (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5">
            <div className="flex items-center justify-between text-zinc-400 text-sm">
              <span>Vendas registradas ({vendas.length})</span>
              <FiShoppingBag className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-bold mt-2">
              {formatarMoeda(totalVendasValor)}
            </p>
          </div>
        )}
      </div>

      {/* Navegação por abas */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setAba("horarios")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
            aba === "horarios"
              ? "bg-amber-500 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
          }`}
        >
          <FiClock className="w-4 h-4" />
          Horários ({agendamentosVisiveis.length})
        </button>

        <button
          type="button"
          onClick={() => setAba("estoque")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
            aba === "estoque"
              ? "bg-amber-500 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
          }`}
        >
          <FiPackage className="w-4 h-4" />
          Estoque ({produtos.length})
        </button>

        {ehEquipe && (
          <button
            type="button"
            onClick={() => setAba("vendas")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
              aba === "vendas"
                ? "bg-amber-500 text-zinc-950"
                : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
            }`}
          >
            <FiShoppingBag className="w-4 h-4" />
            Vendas ({vendas.length})
          </button>
        )}
      </div>

      {/* ==================== ABA: HORÁRIOS ==================== */}
      {aba === "horarios" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário Novo Agendamento */}
          <div className="lg:col-span-1 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 h-fit">
            <h2 className="text-lg font-semibold mb-4">Novo agendamento</h2>

            {erroAgendamento && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                {erroAgendamento}
              </div>
            )}

            <form onSubmit={handleCriarAgendamento} className="space-y-4">
              {ehEquipe ? (
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Cliente
                  </label>
                  <select
                    required
                    value={idClienteAgendamento}
                    onChange={(e) => setIdClienteAgendamento(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-300">
                  Cliente:{" "}
                  <strong className="text-zinc-100">{usuario?.nome}</strong>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Barbeiro
                </label>
                <select
                  required
                  value={idBarbeiro}
                  onChange={(e) => setIdBarbeiro(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="">Selecione um barbeiro</option>
                  {barbeiros.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nome}
                      {b.horario_expediente
                        ? ` (${b.horario_expediente})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Data e hora de início
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dataHoraInicio}
                  onChange={(e) => setDataHoraInicio(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Serviços
                </label>
                {servicos.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    Nenhum serviço cadastrado ainda.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {servicos.map((servico) => {
                      const marcado = servicosSelecionados.includes(servico.id);
                      return (
                        <label
                          key={servico.id}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition ${
                            marcado
                              ? "bg-amber-500/10 border-amber-500/50 text-zinc-100"
                              : "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={marcado}
                              onChange={() => alternarServico(servico.id)}
                              className="accent-amber-500"
                            />
                            <span>{servico.nome}</span>
                          </span>
                          <span className="text-xs text-zinc-400 whitespace-nowrap">
                            {servico.tempo_duracao}min •{" "}
                            {formatarMoeda(servico.preco)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {servicosSelecionados.length > 0 && (
                <div className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-300 flex items-center justify-between">
                  <span>Duração total: {duracaoEstimada} min</span>
                  <span className="font-semibold text-amber-400">
                    {formatarMoeda(precoEstimadoAgendamento)}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={criarAgendamento.isPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
              >
                <FiPlus className="w-4 h-4" />
                {criarAgendamento.isPending ? "Agendando..." : "Agendar"}
              </button>
            </form>
          </div>

          {/* Lista de Agendamentos */}
          <div className="lg:col-span-2 space-y-3">
            {agendamentosQuery.isLoading ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Carregando horários...
              </div>
            ) : agendamentosVisiveis.length === 0 ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Nenhum agendamento encontrado.
              </div>
            ) : (
              agendamentosVisiveis.map((ag) => (
                <div
                  key={ag.id}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-zinc-100">
                        {formatarDataHora(ag.data_hora_inicio)} até{" "}
                        {extrairHora(ag.data_hora_fim)}
                      </span>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                          COR_STATUS[ag.status]
                        }`}
                      >
                        {ag.status}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-400">
                      Cliente:{" "}
                      <span className="text-zinc-200">
                        {nomeUsuarioPorId.get(ag.id_cliente) ?? ag.id_cliente}
                      </span>{" "}
                      • Barbeiro:{" "}
                      <span className="text-zinc-200">
                        {nomeUsuarioPorId.get(ag.id_barbeiro) ?? ag.id_barbeiro}
                      </span>
                    </p>

                    {ag.servicos.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ag.servicos.map((s) => (
                          <span
                            key={s.id}
                            className="text-xs rounded-md bg-zinc-950 border border-zinc-800 px-2 py-0.5 text-zinc-300"
                          >
                            {s.nome} ({s.tempo_duracao}min)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {ehEquipe && ag.status === "Pendente" && (
                      <button
                        type="button"
                        onClick={() => handleAlterarStatus(ag.id, "Confirmado")}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        <FiCheck className="w-3.5 h-3.5" />
                        Confirmar
                      </button>
                    )}

                    {ehEquipe &&
                      (ag.status === "Pendente" ||
                        ag.status === "Confirmado") && (
                        <button
                          type="button"
                          onClick={() =>
                            handleAlterarStatus(ag.id, "Concluído")
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                        >
                          <FiCheck className="w-3.5 h-3.5" />
                          Concluir
                        </button>
                      )}

                    {ag.status !== "Cancelado" && ag.status !== "Concluído" && (
                      <button
                        type="button"
                        onClick={() => handleAlterarStatus(ag.id, "Cancelado")}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        <FiX className="w-3.5 h-3.5" />
                        Cancelar
                      </button>
                    )}

                    {ehEquipe && (
                      <button
                        type="button"
                        title="Excluir agendamento"
                        onClick={() => excluirAgendamento.mutate(ag.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-zinc-700 hover:bg-zinc-800 text-zinc-400 hover:text-red-400 p-1.5 cursor-pointer"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== ABA: ESTOQUE ==================== */}
      {aba === "estoque" && (
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Estoque de produtos</h2>
            {ehEquipe && (
              <Link
                to="/admin"
                className="text-sm text-amber-400 hover:text-amber-300 font-medium"
              >
                + Cadastrar ou editar produtos
              </Link>
            )}
          </div>

          {produtosQuery.isLoading ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              Carregando estoque...
            </div>
          ) : produtos.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              Nenhum produto cadastrado.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-800">
                  <tr>
                    <th className="px-5 py-3 font-medium">Produto</th>
                    <th className="px-5 py-3 font-medium">Preço</th>
                    <th className="px-5 py-3 font-medium">Quantidade</th>
                    <th className="px-5 py-3 font-medium">Estoque mínimo</th>
                    <th className="px-5 py-3 font-medium">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {produtos.map((produto) => {
                    const baixo =
                      Number(produto.quantidade_estoque) <=
                      Number(produto.estoque_minimo);
                    return (
                      <tr key={produto.id} className="hover:bg-zinc-800/30">
                        <td className="px-5 py-3.5 font-medium text-zinc-100">
                          {produto.nome}
                        </td>
                        <td className="px-5 py-3.5 text-zinc-300">
                          {formatarMoeda(produto.preco)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-zinc-100">
                          {produto.quantidade_estoque} un.
                        </td>
                        <td className="px-5 py-3.5 text-zinc-400">
                          {produto.estoque_minimo} un.
                        </td>
                        <td className="px-5 py-3.5">
                          {baixo ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border bg-red-500/15 text-red-300 border-red-500/30">
                              <FiAlertTriangle className="w-3.5 h-3.5" />
                              Estoque baixo
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                              Normal
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== ABA: VENDAS (APENAS EQUIPE) ==================== */}
      {aba === "vendas" && ehEquipe && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário Nova Venda */}
          <div className="lg:col-span-1 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 h-fit">
            <h2 className="text-lg font-semibold mb-4">Registrar venda</h2>

            {erroVenda && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                {erroVenda}
              </div>
            )}

            <form onSubmit={handleCriarVenda} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Cliente
                </label>
                <select
                  required
                  value={idClienteVenda}
                  onChange={(e) => setIdClienteVenda(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="">Selecione um cliente</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="block text-sm font-medium text-zinc-300">
                  Adicionar produto
                </label>
                <select
                  value={produtoSelecionado}
                  onChange={(e) => setProdutoSelecionado(e.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="">Escolha um produto</option>
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} — {formatarMoeda(p.preco)} (Disp.:{" "}
                      {p.quantidade_estoque})
                    </option>
                  ))}
                </select>

                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    value={quantidadeSelecionada}
                    onChange={(e) =>
                      setQuantidadeSelecionada(
                        Math.max(1, Number(e.target.value))
                      )
                    }
                    className="w-24 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAdicionarItemVenda}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 text-zinc-200 px-3 py-2 text-sm font-medium cursor-pointer"
                  >
                    <FiPlus className="w-4 h-4" />
                    Adicionar item
                  </button>
                </div>
              </div>

              {itensVenda.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  {itensVenda.map((item) => {
                    const prod = produtoPorId.get(item.id_produto);
                    return (
                      <div
                        key={item.id_produto}
                        className="flex items-center justify-between gap-2 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                      >
                        <div>
                          <p className="text-zinc-100 font-medium">
                            {item.quantidade}x {prod?.nome ?? item.id_produto}
                          </p>
                          {prod && (
                            <p className="text-xs text-zinc-400">
                              {formatarMoeda(
                                Number(prod.preco) * item.quantidade
                              )}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoverItemVenda(item.id_produto)
                          }
                          className="text-zinc-400 hover:text-red-400 p-1 cursor-pointer"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between text-sm pt-1">
                    <span className="text-zinc-400">Total estimado</span>
                    <span className="font-bold text-amber-400">
                      {formatarMoeda(totalCarrinhoVenda)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={criarVenda.isPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
              >
                <FiShoppingBag className="w-4 h-4" />
                {criarVenda.isPending ? "Registrando..." : "Finalizar venda"}
              </button>
            </form>
          </div>

          {/* Lista de Vendas */}
          <div className="lg:col-span-2 space-y-3">
            {vendasQuery.isLoading ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Carregando vendas...
              </div>
            ) : vendas.length === 0 ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Nenhuma venda registrada ainda.
              </div>
            ) : (
              vendas.map((venda) => (
                <div
                  key={venda.id}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-bold text-amber-400 text-base">
                        {formatarMoeda(venda.valor_total)}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {formatarDataHora(venda.data_hora)}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-400">
                      Cliente:{" "}
                      <span className="text-zinc-200">
                        {nomeUsuarioPorId.get(venda.id_cliente) ??
                          venda.id_cliente}
                      </span>
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {venda.itens.map((item) => (
                        <span
                          key={item.id_produto}
                          className="text-xs rounded-md bg-zinc-950 border border-zinc-800 px-2 py-0.5 text-zinc-300"
                        >
                          {item.quantidade}x {item.nome}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    title="Excluir venda e devolver produtos ao estoque"
                    onClick={() => excluirVenda.mutate(venda.id)}
                    className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-lg border border-zinc-700 hover:bg-zinc-800 hover:text-red-400 text-zinc-300 px-3 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                    Estornar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
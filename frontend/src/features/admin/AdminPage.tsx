import { useState } from "react";
import type { FormEvent } from "react";
import {
  FiCalendar,
  FiCheck,
  FiClock,
  FiEdit2,
  FiPackage,
  FiPlus,
  FiSave,
  FiScissors,
  FiTrash2,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { extrairMensagemErro } from "../../lib/api";
import { useAtualizarUsuario, useUsuarios } from "../auth/auth.api";
import type { Usuario } from "../auth/auth.types";
import {
  useAtualizarProduto,
  useCriarProduto,
  useExcluirProduto,
  useProdutos,
} from "../produtos/produtos.api";
import type { Produto } from "../produtos/produto.types";
import {
  useAtualizarServico,
  useCriarServico,
  useExcluirServico,
  useServicos,
} from "../servicos/servicos.api";
import type { Servico } from "../servicos/servico.types";

type AbaAdmin = "produtos" | "servicos" | "escalas";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatarMoeda(valor: number | string) {
  return formatadorMoeda.format(Number(valor) || 0);
}

function CardEscalaBarbeiro({ barbeiro }: { barbeiro: Usuario }) {
  const atualizarUsuario = useAtualizarUsuario();

  const [horarioExpediente, setHorarioExpediente] = useState(
    barbeiro.horario_expediente ?? ""
  );
  const [diasFolga, setDiasFolga] = useState(barbeiro.dias_folga ?? "");
  const [salvoComSucesso, setSalvoComSucesso] = useState(false);

  function handleSalvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSalvoComSucesso(false);

    atualizarUsuario.mutate(
      {
        id: barbeiro.id,
        dados: {
          horario_expediente: horarioExpediente.trim(),
          dias_folga: diasFolga.trim(),
        },
      },
      {
        onSuccess: () => {
          setSalvoComSucesso(true);
        },
      }
    );
  }

  return (
    <form
      onSubmit={handleSalvar}
      className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-zinc-100">{barbeiro.nome}</h3>
          <p className="text-xs text-zinc-400">
            {barbeiro.email}
            {barbeiro.telefone ? ` • ${barbeiro.telefone}` : ""}
          </p>
        </div>

        {salvoComSucesso && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-2.5 py-1 w-fit">
            <FiCheck className="w-3.5 h-3.5" />
            Escala atualizada
          </span>
        )}
      </div>

      {atualizarUsuario.isError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-sm text-red-300">
          {extrairMensagemErro(atualizarUsuario.error)}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Horário de expediente
          </label>
          <div className="relative">
            <FiClock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={horarioExpediente}
              onChange={(e) => {
                setHorarioExpediente(e.target.value);
                setSalvoComSucesso(false);
              }}
              placeholder="Ex.: 09:00 às 19:00"
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Dias de folga
          </label>
          <div className="relative">
            <FiCalendar className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={diasFolga}
              onChange={(e) => {
                setDiasFolga(e.target.value);
                setSalvoComSucesso(false);
              }}
              placeholder="Ex.: Domingo, Segunda"
              className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={atualizarUsuario.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold px-4 py-2 text-sm transition cursor-pointer"
        >
          <FiSave className="w-4 h-4" />
          {atualizarUsuario.isPending ? "Salvando..." : "Salvar escala"}
        </button>
      </div>
    </form>
  );
}

export function AdminPage() {
  const [aba, setAba] = useState<AbaAdmin>("produtos");

  // Queries
  const produtosQuery = useProdutos();
  const servicosQuery = useServicos();
  const usuariosQuery = useUsuarios();

  // Mutations de Produtos
  const criarProduto = useCriarProduto();
  const atualizarProduto = useAtualizarProduto();
  const excluirProduto = useExcluirProduto();

  // Mutations de Serviços
  const criarServico = useCriarServico();
  const atualizarServico = useAtualizarServico();
  const excluirServico = useExcluirServico();

  // Formulário de Produto
  const [produtoEditandoId, setProdutoEditandoId] = useState<string | null>(
    null
  );
  const [nomeProduto, setNomeProduto] = useState("");
  const [precoProduto, setPrecoProduto] = useState("");
  const [quantidadeEstoque, setQuantidadeEstoque] = useState("0");
  const [estoqueMinimo, setEstoqueMinimo] = useState("0");
  const [erroProduto, setErroProduto] = useState<string | null>(null);

  // Formulário de Serviço
  const [servicoEditandoId, setServicoEditandoId] = useState<string | null>(
    null
  );
  const [nomeServico, setNomeServico] = useState("");
  const [descricaoServico, setDescricaoServico] = useState("");
  const [precoServico, setPrecoServico] = useState("");
  const [tempoDuracao, setTempoDuracao] = useState("30");
  const [erroServico, setErroServico] = useState<string | null>(null);

  const produtos = produtosQuery.data ?? [];
  const servicos = servicosQuery.data ?? [];
  const barbeiros = (usuariosQuery.data ?? []).filter(
    (u) => u.tipo_acesso === "Barbeiro"
  );

  // ==================== HANDLERS PRODUTOS ====================
  function limparFormProduto() {
    setProdutoEditandoId(null);
    setNomeProduto("");
    setPrecoProduto("");
    setQuantidadeEstoque("0");
    setEstoqueMinimo("0");
    setErroProduto(null);
  }

  function iniciarEdicaoProduto(produto: Produto) {
    setProdutoEditandoId(produto.id);
    setNomeProduto(produto.nome);
    setPrecoProduto(String(produto.preco));
    setQuantidadeEstoque(String(produto.quantidade_estoque));
    setEstoqueMinimo(String(produto.estoque_minimo));
    setErroProduto(null);
  }

  function handleSalvarProduto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroProduto(null);

    const precoNum = Number(precoProduto.replace(",", "."));
    const qtdNum = Number(quantidadeEstoque);
    const minNum = Number(estoqueMinimo);

    if (!nomeProduto.trim()) {
      setErroProduto("Informe o nome do produto.");
      return;
    }
    if (Number.isNaN(precoNum) || precoNum < 0) {
      setErroProduto("Informe um preço válido.");
      return;
    }
    if (Number.isNaN(qtdNum) || qtdNum < 0) {
      setErroProduto("Informe uma quantidade em estoque válida.");
      return;
    }
    if (Number.isNaN(minNum) || minNum < 0) {
      setErroProduto("Informe um estoque mínimo válido.");
      return;
    }

    const payload = {
      nome: nomeProduto.trim(),
      preco: precoNum,
      quantidade_estoque: qtdNum,
      estoque_minimo: minNum,
    };

    if (produtoEditandoId) {
      atualizarProduto.mutate(
        { id: produtoEditandoId, dados: payload },
        {
          onSuccess: limparFormProduto,
          onError: (err) => setErroProduto(extrairMensagemErro(err)),
        }
      );
    } else {
      criarProduto.mutate(payload, {
        onSuccess: limparFormProduto,
        onError: (err) => setErroProduto(extrairMensagemErro(err)),
      });
    }
  }

  function handleExcluirProduto(id: string) {
    setErroProduto(null);
    excluirProduto.mutate(id, {
      onSuccess: () => {
        if (produtoEditandoId === id) {
          limparFormProduto();
        }
      },
      onError: (err) => setErroProduto(extrairMensagemErro(err)),
    });
  }

  // ==================== HANDLERS SERVIÇOS ====================
  function limparFormServico() {
    setServicoEditandoId(null);
    setNomeServico("");
    setDescricaoServico("");
    setPrecoServico("");
    setTempoDuracao("30");
    setErroServico(null);
  }

  function iniciarEdicaoServico(servico: Servico) {
    setServicoEditandoId(servico.id);
    setNomeServico(servico.nome);
    setDescricaoServico(servico.descricao ?? "");
    setPrecoServico(String(servico.preco));
    setTempoDuracao(String(servico.tempo_duracao));
    setErroServico(null);
  }

  function handleSalvarServico(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroServico(null);

    const precoNum = Number(precoServico.replace(",", "."));
    const duracaoNum = Number(tempoDuracao);

    if (!nomeServico.trim()) {
      setErroServico("Informe o nome do serviço.");
      return;
    }
    if (Number.isNaN(precoNum) || precoNum < 0) {
      setErroServico("Informe um preço válido.");
      return;
    }
    if (Number.isNaN(duracaoNum) || duracaoNum <= 0) {
      setErroServico("Informe uma duração maior que zero.");
      return;
    }

    if (servicoEditandoId) {
      atualizarServico.mutate(
        {
          id: servicoEditandoId,
          dados: {
            nome: nomeServico.trim(),
            descricao: descricaoServico.trim(),
            preco: precoNum,
            tempo_duracao: duracaoNum,
          },
        },
        {
          onSuccess: limparFormServico,
          onError: (err) => setErroServico(extrairMensagemErro(err)),
        }
      );
    } else {
      criarServico.mutate(
        {
          nome: nomeServico.trim(),
          ...(descricaoServico.trim()
            ? { descricao: descricaoServico.trim() }
            : {}),
          preco: precoNum,
          tempo_duracao: duracaoNum,
        },
        {
          onSuccess: limparFormServico,
          onError: (err) => setErroServico(extrairMensagemErro(err)),
        }
      );
    }
  }

  function handleExcluirServico(id: string) {
    setErroServico(null);
    excluirServico.mutate(id, {
      onSuccess: () => {
        if (servicoEditandoId === id) {
          limparFormServico();
        }
      },
      onError: (err) => setErroServico(extrairMensagemErro(err)),
    });
  }

  const salvandoProduto = criarProduto.isPending || atualizarProduto.isPending;
  const salvandoServico = criarServico.isPending || atualizarServico.isPending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Painel Administrativo
        </h1>
        <p className="text-sm text-zinc-400">
          Gerencie o catálogo de produtos, os serviços oferecidos e a escala dos
          barbeiros.
        </p>
      </div>

      {/* Abas */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setAba("produtos")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
            aba === "produtos"
              ? "bg-amber-500 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
          }`}
        >
          <FiPackage className="w-4 h-4" />
          Produtos ({produtos.length})
        </button>

        <button
          type="button"
          onClick={() => setAba("servicos")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
            aba === "servicos"
              ? "bg-amber-500 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
          }`}
        >
          <FiScissors className="w-4 h-4" />
          Serviços ({servicos.length})
        </button>

        <button
          type="button"
          onClick={() => setAba("escalas")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition cursor-pointer ${
            aba === "escalas"
              ? "bg-amber-500 text-zinc-950"
              : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800"
          }`}
        >
          <FiUsers className="w-4 h-4" />
          Escala dos Barbeiros ({barbeiros.length})
        </button>
      </div>

      {/* ==================== ABA: PRODUTOS ==================== */}
      {aba === "produtos" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 h-fit">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-semibold">
                {produtoEditandoId ? "Editar produto" : "Novo produto"}
              </h2>
              {produtoEditandoId && (
                <button
                  type="button"
                  onClick={limparFormProduto}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                  Cancelar
                </button>
              )}
            </div>

            {erroProduto && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                {erroProduto}
              </div>
            )}

            <form onSubmit={handleSalvarProduto} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Nome do produto
                </label>
                <input
                  type="text"
                  required
                  value={nomeProduto}
                  onChange={(e) => setNomeProduto(e.target.value)}
                  placeholder="Ex.: Pomada Modeladora Matte"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={precoProduto}
                  onChange={(e) => setPrecoProduto(e.target.value)}
                  placeholder="39.90"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Estoque atual
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={quantidadeEstoque}
                    onChange={(e) => setQuantidadeEstoque(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Estoque mínimo
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={estoqueMinimo}
                    onChange={(e) => setEstoqueMinimo(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={salvandoProduto}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
              >
                {produtoEditandoId ? (
                  <>
                    <FiSave className="w-4 h-4" />
                    {salvandoProduto ? "Salvando..." : "Salvar alterações"}
                  </>
                ) : (
                  <>
                    <FiPlus className="w-4 h-4" />
                    {salvandoProduto ? "Cadastrando..." : "Cadastrar produto"}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-3">
            {produtosQuery.isLoading ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Carregando produtos...
              </div>
            ) : produtos.length === 0 ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Nenhum produto cadastrado ainda.
              </div>
            ) : (
              produtos.map((produto) => (
                <div
                  key={produto.id}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-semibold text-zinc-100">
                      {produto.nome}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      <span className="text-amber-400 font-medium">
                        {formatarMoeda(produto.preco)}
                      </span>{" "}
                      • Estoque:{" "}
                      <span className="text-zinc-200 font-medium">
                        {produto.quantidade_estoque} un.
                      </span>{" "}
                      (mín. {produto.estoque_minimo})
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => iniciarEdicaoProduto(produto)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExcluirProduto(produto.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 hover:text-red-400 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      Excluir
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== ABA: SERVIÇOS ==================== */}
      {aba === "servicos" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 rounded-2xl bg-zinc-900 border border-zinc-800 p-6 h-fit">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-lg font-semibold">
                {servicoEditandoId ? "Editar serviço" : "Novo serviço"}
              </h2>
              {servicoEditandoId && (
                <button
                  type="button"
                  onClick={limparFormServico}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  <FiX className="w-3.5 h-3.5" />
                  Cancelar
                </button>
              )}
            </div>

            {erroServico && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                {erroServico}
              </div>
            )}

            <form onSubmit={handleSalvarServico} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Nome do serviço
                </label>
                <input
                  type="text"
                  required
                  value={nomeServico}
                  onChange={(e) => setNomeServico(e.target.value)}
                  placeholder="Ex.: Corte Degradê"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Descrição (opcional)
                </label>
                <textarea
                  rows={2}
                  value={descricaoServico}
                  onChange={(e) => setDescricaoServico(e.target.value)}
                  placeholder="Detalhes do atendimento..."
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={precoServico}
                    onChange={(e) => setPrecoServico(e.target.value)}
                    placeholder="45.00"
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                    Duração (min)
                  </label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={tempoDuracao}
                    onChange={(e) => setTempoDuracao(e.target.value)}
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={salvandoServico}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
              >
                {servicoEditandoId ? (
                  <>
                    <FiSave className="w-4 h-4" />
                    {salvandoServico ? "Salvando..." : "Salvar alterações"}
                  </>
                ) : (
                  <>
                    <FiPlus className="w-4 h-4" />
                    {salvandoServico ? "Cadastrando..." : "Cadastrar serviço"}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-3">
            {servicosQuery.isLoading ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Carregando serviços...
              </div>
            ) : servicos.length === 0 ? (
              <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
                Nenhum serviço cadastrado ainda.
              </div>
            ) : (
              servicos.map((servico) => (
                <div
                  key={servico.id}
                  className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-semibold text-zinc-100">
                      {servico.nome}
                    </h3>
                    {servico.descricao && (
                      <p className="text-xs text-zinc-400">
                        {servico.descricao}
                      </p>
                    )}
                    <p className="text-sm text-zinc-400">
                      <span className="text-amber-400 font-medium">
                        {formatarMoeda(servico.preco)}
                      </span>{" "}
                      • {servico.tempo_duracao} minutos
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => iniciarEdicaoServico(servico)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExcluirServico(servico.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:bg-zinc-800 hover:text-red-400 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      Excluir
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================== ABA: ESCALA DOS BARBEIROS ==================== */}
      {aba === "escalas" && (
        <div className="space-y-4">
          {usuariosQuery.isLoading ? (
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
              Carregando barbeiros...
            </div>
          ) : barbeiros.length === 0 ? (
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-8 text-center text-sm text-zinc-400">
              Nenhum usuário com perfil de Barbeiro cadastrado ainda.
            </div>
          ) : (
            barbeiros.map((barbeiro) => (
              <CardEscalaBarbeiro key={barbeiro.id} barbeiro={barbeiro} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
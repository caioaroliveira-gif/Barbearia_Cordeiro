import { useState } from "react";
import type { FormEvent } from "react";
import { TbCheck, TbEdit, TbPlus, TbTrash, TbX } from "react-icons/tb";
import { extrairMensagemErro } from "../../../lib/api";
import { formatarMoeda } from "../../../lib/formatters";
import {
  useAtualizarProduto,
  useCriarProduto,
  useExcluirProduto,
} from "../../produtos/produtos.api";
import type { Produto } from "../../produtos/produto.types";

interface AbaProdutosProps {
  produtos: Produto[];
  carregando: boolean;
}

export function AbaProdutos({ produtos, carregando }: AbaProdutosProps) {
  const criarProduto = useCriarProduto();
  const atualizarProduto = useAtualizarProduto();
  const excluirProduto = useExcluirProduto();

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("0");
  const [minimo, setMinimo] = useState("0");
  const [erro, setErro] = useState<string | null>(null);

  function limpar() {
    setEditandoId(null);
    setNome("");
    setPreco("");
    setEstoque("0");
    setMinimo("0");
    setErro(null);
  }

  function editar(produto: Produto) {
    setEditandoId(produto.id);
    setNome(produto.nome);
    setPreco(String(produto.preco));
    setEstoque(String(produto.quantidade_estoque));
    setMinimo(String(produto.estoque_minimo));
    setErro(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    const payload = {
      nome: nome.trim(),
      preco: Number(preco),
      quantidade_estoque: Number(estoque),
      estoque_minimo: Number(minimo),
    };

    if (editandoId) {
      atualizarProduto.mutate(
        { id: editandoId, dados: payload },
        {
          onSuccess: limpar,
          onError: (err) => setErro(extrairMensagemErro(err)),
        },
      );
    } else {
      criarProduto.mutate(payload, {
        onSuccess: limpar,
        onError: (err) => setErro(extrairMensagemErro(err)),
      });
    }
  }

  const salvando = criarProduto.isPending || atualizarProduto.isPending;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 rounded-sm bg-wood border border-white/10 p-6 h-fit">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-paper">
            {editandoId ? "Editar produto" : "Novo produto"}
          </h2>
          {editandoId && (
            <button
              type="button"
              onClick={limpar}
              className="inline-flex items-center gap-1 text-xs text-paper/60 hover:text-paper cursor-pointer"
            >
              <TbX size={14} />
              Cancelar
            </button>
          )}
        </div>

        {erro && (
          <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-3.5 py-2.5 text-sm text-paper">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-paper/80 mb-1.5">Nome</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Pomada Modeladora Matte"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Preço (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              placeholder="39.90"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-paper/80 mb-1.5">
                Estoque
              </label>
              <input
                type="number"
                min="0"
                required
                value={estoque}
                onChange={(e) => setEstoque(e.target.value)}
                className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
              />
            </div>

            <div>
              <label className="block text-sm text-paper/80 mb-1.5">
                Mínimo
              </label>
              <input
                type="number"
                min="0"
                required
                value={minimo}
                onChange={(e) => setMinimo(e.target.value)}
                className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
          >
            {editandoId ? <TbCheck size={16} /> : <TbPlus size={16} />}
            {salvando
              ? "Salvando..."
              : editandoId
                ? "Salvar alterações"
                : "Cadastrar produto"}
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-3">
        {carregando ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Carregando produtos...
          </div>
        ) : produtos.length === 0 ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Nenhum produto cadastrado.
          </div>
        ) : (
          produtos.map((produto) => (
            <div
              key={produto.id}
              className="rounded-sm bg-wood border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-paper">{produto.nome}</h3>
                <p className="text-sm text-paper/60 mt-1">
                  <span className="text-brass-light font-medium">
                    {formatarMoeda(produto.preco)}
                  </span>{" "}
                  • Estoque:{" "}
                  <span className="text-paper">
                    {produto.quantidade_estoque} un.
                  </span>{" "}
                  (mín. {produto.estoque_minimo})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => editar(produto)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 hover:border-brass px-3 py-1.5 text-xs font-medium text-paper cursor-pointer"
                >
                  <TbEdit size={14} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    excluirProduto.mutate(produto.id, {
                      onError: (err) => setErro(extrairMensagemErro(err)),
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 hover:bg-bordeaux/40 px-3 py-1.5 text-xs font-medium text-paper/80 cursor-pointer"
                >
                  <TbTrash size={14} />
                  Excluir
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import type { FormEvent } from "react";
import { TbPlus, TbShoppingBag, TbTrash } from "react-icons/tb";
import { extrairMensagemErro } from "../../../lib/api";
import { formatarDataHora, formatarMoeda } from "../../../lib/formatters";
import type { Usuario } from "../../auth/auth.types";
import type { Produto } from "../../produtos/produto.types";
import { useCriarVenda, useExcluirVenda } from "../../vendas/vendas.api";
import type { ItemVendaInput, Venda } from "../../vendas/venda.types";

interface AbaVendasProps {
  vendas: Venda[];
  carregando: boolean;
  clientes: Usuario[];
  produtos: Produto[];
  nomeUsuarioPorId: Map<string, string>;
}

export function AbaVendas({
  vendas,
  carregando,
  clientes,
  produtos,
  nomeUsuarioPorId,
}: AbaVendasProps) {
  const criarVenda = useCriarVenda();
  const excluirVenda = useExcluirVenda();

  const [idCliente, setIdCliente] = useState("");
  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [itens, setItens] = useState<ItemVendaInput[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const produtoPorId = new Map(produtos.map((p) => [p.id, p]));

  const totalCarrinho = itens.reduce((acc, item) => {
    const prod = produtoPorId.get(item.id_produto);
    return acc + (prod ? Number(prod.preco) * item.quantidade : 0);
  }, 0);

  function adicionarItem() {
    setErro(null);
    if (!produtoSelecionado) {
      setErro("Selecione um produto.");
      return;
    }

    setItens((prev) => {
      const existe = prev.find((i) => i.id_produto === produtoSelecionado);
      if (existe) {
        return prev.map((i) =>
          i.id_produto === produtoSelecionado
            ? { ...i, quantidade: i.quantidade + quantidade }
            : i
        );
      }
      return [...prev, { id_produto: produtoSelecionado, quantidade }];
    });

    setProdutoSelecionado("");
    setQuantidade(1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    if (!idCliente || itens.length === 0) {
      setErro("Selecione o cliente e adicione pelo menos um produto.");
      return;
    }

    criarVenda.mutate(
      { id_cliente: idCliente, itens },
      {
        onSuccess: () => {
          setIdCliente("");
          setItens([]);
        },
        onError: (err) => setErro(extrairMensagemErro(err)),
      }
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Formulário */}
      <div className="lg:col-span-1 rounded-sm bg-wood border border-white/10 p-6 h-fit">
        <h2 className="font-display text-xl text-paper mb-4">
          Registrar venda
        </h2>

        {erro && (
          <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-3.5 py-2.5 text-sm text-paper">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Cliente
            </label>
            <select
              required
              value={idCliente}
              onChange={(e) => setIdCliente(e.target.value)}
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
            >
              <option value="">Selecione um cliente</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="block text-sm text-paper/80">
              Adicionar produto
            </label>
            <select
              value={produtoSelecionado}
              onChange={(e) => setProdutoSelecionado(e.target.value)}
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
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
                value={quantidade}
                onChange={(e) =>
                  setQuantidade(Math.max(1, Number(e.target.value)))
                }
                className="w-20 rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper focus:outline-none focus:border-brass"
              />
              <button
                type="button"
                onClick={adicionarItem}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border border-white/15 hover:border-brass text-paper px-3 py-2 text-sm font-medium cursor-pointer"
              >
                <TbPlus size={15} />
                Adicionar
              </button>
            </div>
          </div>

          {itens.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              {itens.map((item) => {
                const prod = produtoPorId.get(item.id_produto);
                return (
                  <div
                    key={item.id_produto}
                    className="flex items-center justify-between gap-2 rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="text-paper font-medium">
                        {item.quantidade}x {prod?.nome ?? item.id_produto}
                      </p>
                      {prod && (
                        <p className="text-xs text-paper/60">
                          {formatarMoeda(Number(prod.preco) * item.quantidade)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setItens((prev) =>
                          prev.filter((i) => i.id_produto !== item.id_produto)
                        )
                      }
                      className="text-paper/60 hover:text-paper p-1 cursor-pointer"
                    >
                      <TbTrash size={15} />
                    </button>
                  </div>
                );
              })}

              <div className="flex justify-between text-sm pt-1">
                <span className="text-paper/60">Total estimado</span>
                <span className="font-bold text-brass-light">
                  {formatarMoeda(totalCarrinho)}
                </span>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={criarVenda.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
          >
            <TbShoppingBag size={16} />
            {criarVenda.isPending ? "Registrando..." : "Finalizar venda"}
          </button>
        </form>
      </div>

      {/* Lista */}
      <div className="lg:col-span-2 space-y-3">
        {carregando ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Carregando vendas...
          </div>
        ) : vendas.length === 0 ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Nenhuma venda registrada ainda.
          </div>
        ) : (
          vendas.map((venda) => (
            <div
              key={venda.id}
              className="rounded-sm bg-wood border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-brass-light text-base">
                    {formatarMoeda(venda.valor_total)}
                  </span>
                  <span className="text-xs text-paper/60">
                    {formatarDataHora(venda.data_hora)}
                  </span>
                </div>

                <p className="text-sm text-paper/60">
                  Cliente:{" "}
                  <span className="text-paper">
                    {nomeUsuarioPorId.get(venda.id_cliente) ?? venda.id_cliente}
                  </span>
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {venda.itens.map((item) => (
                    <span
                      key={item.id_produto}
                      className="text-xs rounded-sm bg-wood-dark border border-white/10 px-2 py-0.5 text-paper/80"
                    >
                      {item.quantidade}x {item.nome}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                title="Estornar venda e devolver ao estoque"
                onClick={() => excluirVenda.mutate(venda.id)}
                className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-sm border border-white/15 hover:bg-white/5 text-paper/80 px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <TbTrash size={14} />
                Estornar
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
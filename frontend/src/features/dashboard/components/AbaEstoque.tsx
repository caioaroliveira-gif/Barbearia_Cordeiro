import { Link } from "react-router";
import { TbAlertTriangle } from "react-icons/tb";
import { formatarMoeda } from "../../../lib/formatters";
import type { Produto } from "../../produtos/produto.types";

interface AbaEstoqueProps {
  produtos: Produto[];
  carregando: boolean;
  ehAdmin: boolean;
}

export function AbaEstoque({ produtos, carregando, ehAdmin }: AbaEstoqueProps) {
  return (
    <div className="rounded-sm bg-wood border border-white/10 overflow-hidden">
      <div className="p-5 border-b border-white/10 flex items-center justify-between gap-4">
        <h2 className="font-display text-xl text-paper">Estoque de produtos</h2>
        {ehAdmin && (
          <Link
            to="/admin"
            className="text-sm text-brass-light hover:text-brass font-medium"
          >
            + Gerenciar produtos
          </Link>
        )}
      </div>

      {carregando ? (
        <div className="p-8 text-center text-sm text-paper/60">
          Carregando estoque...
        </div>
      ) : produtos.length === 0 ? (
        <div className="p-8 text-center text-sm text-paper/60">
          Nenhum produto cadastrado.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-wood-dark text-paper/60 border-b border-white/10">
              <tr>
                <th className="px-5 py-3 font-medium">Produto</th>
                <th className="px-5 py-3 font-medium">Preço</th>
                <th className="px-5 py-3 font-medium">Quantidade</th>
                <th className="px-5 py-3 font-medium">Mínimo</th>
                <th className="px-5 py-3 font-medium">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {produtos.map((produto) => {
                const baixo =
                  Number(produto.quantidade_estoque) <=
                  Number(produto.estoque_minimo);
                return (
                  <tr key={produto.id} className="hover:bg-white/5">
                    <td className="px-5 py-3.5 font-medium text-paper">
                      {produto.nome}
                    </td>
                    <td className="px-5 py-3.5 text-brass-light">
                      {formatarMoeda(produto.preco)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-paper">
                      {produto.quantidade_estoque} un.
                    </td>
                    <td className="px-5 py-3.5 text-paper/60">
                      {produto.estoque_minimo} un.
                    </td>
                    <td className="px-5 py-3.5">
                      {baixo ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-sm border bg-bordeaux/40 text-paper border-bordeaux-light">
                          <TbAlertTriangle size={14} />
                          Estoque baixo
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-sm border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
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
  );
}
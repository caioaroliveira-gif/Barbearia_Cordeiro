import { useState } from "react";
import { TbPackage, TbScissors, TbUsers } from "react-icons/tb";
import { useUsuarios } from "../auth/auth.api";
import { useProdutos } from "../produtos/produtos.api";
import { useServicos } from "../servicos/servicos.api";
import { AbaProdutos } from "./components/AbaProdutos";
import { AbaServicos } from "./components/AbaServicos";
import { AbaBarbeiros } from "./components/AbaBarbeiros";

type AbaAdmin = "produtos" | "servicos" | "barbeiros";

export function AdminPage() {
  const [aba, setAba] = useState<AbaAdmin>("produtos");

  const produtosQuery = useProdutos();
  const servicosQuery = useServicos();
  const usuariosQuery = useUsuarios();

  const produtos = produtosQuery.data ?? [];
  const servicos = servicosQuery.data ?? [];
  const barbeiros = (usuariosQuery.data ?? []).filter(
    (u) => u.tipo_acesso === "Barbeiro"
  );

  const tabClass = (selecionada: boolean) =>
    `inline-flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
      selecionada
        ? "bg-brass text-ink"
        : "bg-wood text-paper/80 border border-white/10 hover:border-brass/40"
    }`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-paper">
          Painel Administrativo
        </h1>
        <p className="text-sm text-paper/60 mt-1">
          Gerencie produtos, serviços e a equipe de barbeiros.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setAba("produtos")}
          className={tabClass(aba === "produtos")}
        >
          <TbPackage size={16} />
          Produtos ({produtos.length})
        </button>

        <button
          type="button"
          onClick={() => setAba("servicos")}
          className={tabClass(aba === "servicos")}
        >
          <TbScissors size={16} />
          Serviços ({servicos.length})
        </button>

        <button
          type="button"
          onClick={() => setAba("barbeiros")}
          className={tabClass(aba === "barbeiros")}
        >
          <TbUsers size={16} />
          Barbeiros e Escalas ({barbeiros.length})
        </button>
      </div>

      {aba === "produtos" && (
        <AbaProdutos
          produtos={produtos}
          carregando={produtosQuery.isLoading}
        />
      )}

      {aba === "servicos" && (
        <AbaServicos
          servicos={servicos}
          carregando={servicosQuery.isLoading}
        />
      )}

      {aba === "barbeiros" && (
        <AbaBarbeiros
          barbeiros={barbeiros}
          carregando={usuariosQuery.isLoading}
        />
      )}
    </div>
  );
}
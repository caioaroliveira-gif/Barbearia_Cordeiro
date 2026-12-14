import { useState } from "react";
import type { FormEvent } from "react";
import { TbCheck, TbEdit, TbPlus, TbTrash, TbX } from "react-icons/tb";
import { extrairMensagemErro } from "../../../lib/api";
import { formatarMoeda } from "../../../lib/formatters";
import {
  useAtualizarServico,
  useCriarServico,
  useExcluirServico,
} from "../../servicos/servicos.api";
import type { Servico } from "../../servicos/servico.types";

interface AbaServicosProps {
  servicos: Servico[];
  carregando: boolean;
}

export function AbaServicos({ servicos, carregando }: AbaServicosProps) {
  const criarServico = useCriarServico();
  const atualizarServico = useAtualizarServico();
  const excluirServico = useExcluirServico();

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [duracao, setDuracao] = useState("30");
  const [erro, setErro] = useState<string | null>(null);

  function limpar() {
    setEditandoId(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setDuracao("30");
    setErro(null);
  }

  function editar(servico: Servico) {
    setEditandoId(servico.id);
    setNome(servico.nome);
    setDescricao(servico.descricao ?? "");
    setPreco(String(servico.preco));
    setDuracao(String(servico.tempo_duracao));
    setErro(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    const payload = {
      nome: nome.trim(),
      ...(descricao.trim() ? { descricao: descricao.trim() } : {}),
      preco: Number(preco),
      tempo_duracao: Number(duracao),
    };

    if (editandoId) {
      atualizarServico.mutate(
        { id: editandoId, dados: payload },
        {
          onSuccess: limpar,
          onError: (err) => setErro(extrairMensagemErro(err)),
        }
      );
    } else {
      criarServico.mutate(payload, {
        onSuccess: limpar,
        onError: (err) => setErro(extrairMensagemErro(err)),
      });
    }
  }

  const salvando = criarServico.isPending || atualizarServico.isPending;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 rounded-sm bg-wood border border-white/10 p-6 h-fit">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-paper">
            {editandoId ? "Editar serviço" : "Novo serviço"}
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
              placeholder="Ex.: Corte tradicional"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Descrição (opcional)
            </label>
            <textarea
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Máquina e tesoura, acabamento na navalha"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                placeholder="45.00"
                className="w-full rounded-sm bg-wood-dark border border-white/10 px-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
              />
            </div>

            <div>
              <label className="block text-sm text-paper/80 mb-1.5">
                Duração (min)
              </label>
              <input
                type="number"
                min="5"
                required
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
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
              : "Cadastrar serviço"}
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-3">
        {carregando ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Carregando serviços...
          </div>
        ) : servicos.length === 0 ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Nenhum serviço cadastrado.
          </div>
        ) : (
          servicos.map((servico) => (
            <div
              key={servico.id}
              className="rounded-sm bg-wood border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-paper">{servico.nome}</h3>
                {servico.descricao && (
                  <p className="text-xs text-paper/60 mt-0.5">
                    {servico.descricao}
                  </p>
                )}
                <p className="text-sm text-paper/60 mt-1">
                  <span className="text-brass-light font-medium">
                    {formatarMoeda(servico.preco)}
                  </span>{" "}
                  • {servico.tempo_duracao} minutos
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => editar(servico)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 hover:border-brass px-3 py-1.5 text-xs font-medium text-paper cursor-pointer"
                >
                  <TbEdit size={14} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    excluirServico.mutate(servico.id, {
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
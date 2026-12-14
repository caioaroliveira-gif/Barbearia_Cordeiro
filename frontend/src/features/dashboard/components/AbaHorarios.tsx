import { useState } from "react";
import type { FormEvent } from "react";
import { TbCheck, TbPlus, TbTrash, TbX } from "react-icons/tb";
import { extrairMensagemErro } from "../../../lib/api";
import {
  extrairHora,
  formatarDataHora,
  formatarMoeda,
} from "../../../lib/formatters";
import type { Usuario } from "../../auth/auth.types";
import type { Servico } from "../../servicos/servico.types";
import {
  useAtualizarAgendamento,
  useCriarAgendamento,
  useExcluirAgendamento,
} from "../../agendamentos/agendamentos.api";
import type {
  Agendamento,
  StatusAgendamento,
} from "../../agendamentos/agendamento.types";

interface AbaHorariosProps {
  usuarioAtual: Usuario | null;
  ehEquipe: boolean;
  agendamentos: Agendamento[];
  carregando: boolean;
  clientes: Usuario[];
  barbeiros: Usuario[];
  servicos: Servico[];
  nomeUsuarioPorId: Map<string, string>;
}

const COR_STATUS: Record<StatusAgendamento, string> = {
  Pendente: "bg-brass/15 text-brass-light border-brass/40",
  Confirmado: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Concluído: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Cancelado: "bg-bordeaux/40 text-paper/80 border-bordeaux-light",
};

export function AbaHorarios({
  usuarioAtual,
  ehEquipe,
  agendamentos,
  carregando,
  clientes,
  barbeiros,
  servicos,
  nomeUsuarioPorId,
}: AbaHorariosProps) {
  const criarAgendamento = useCriarAgendamento();
  const atualizarAgendamento = useAtualizarAgendamento();
  const excluirAgendamento = useExcluirAgendamento();

  const [idCliente, setIdCliente] = useState("");
  const [idBarbeiro, setIdBarbeiro] = useState("");
  const [dataHoraInicio, setDataHoraInicio] = useState("");
  const [servicosSelecionados, setServicosSelecionados] = useState<string[]>(
    []
  );
  const [erro, setErro] = useState<string | null>(null);

  const duracaoTotal = servicos
    .filter((s) => servicosSelecionados.includes(s.id))
    .reduce((acc, s) => acc + Number(s.tempo_duracao), 0);

  const precoTotal = servicos
    .filter((s) => servicosSelecionados.includes(s.id))
    .reduce((acc, s) => acc + Number(s.preco), 0);

  function alternarServico(id: string) {
    setServicosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    const clienteFinal = ehEquipe ? idCliente : usuarioAtual?.id ?? "";
    if (!clienteFinal || !idBarbeiro || !dataHoraInicio) {
      setErro("Preencha cliente, barbeiro e data/hora.");
      return;
    }
    if (servicosSelecionados.length === 0) {
      setErro("Selecione pelo menos um serviço.");
      return;
    }

    const dataNormalizada =
      dataHoraInicio.length === 16 ? `${dataHoraInicio}:00` : dataHoraInicio;

    criarAgendamento.mutate(
      {
        id_cliente: clienteFinal,
        id_barbeiro: idBarbeiro,
        data_hora_inicio: dataNormalizada,
        servicos: servicosSelecionados,
      },
      {
        onSuccess: () => {
          setIdCliente("");
          setIdBarbeiro("");
          setDataHoraInicio("");
          setServicosSelecionados([]);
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
          Novo agendamento
        </h2>

        {erro && (
          <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-3.5 py-2.5 text-sm text-paper">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {ehEquipe ? (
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
          ) : (
            <div className="rounded-sm bg-wood-dark border border-white/10 px-3 py-2.5 text-sm text-paper/70">
              Cliente: <strong className="text-paper">{usuarioAtual?.nome}</strong>
            </div>
          )}

          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Barbeiro
            </label>
            <select
              required
              value={idBarbeiro}
              onChange={(e) => setIdBarbeiro(e.target.value)}
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
            >
              <option value="">Selecione um barbeiro</option>
              {barbeiros.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nome}
                  {b.horario_expediente ? ` (${b.horario_expediente})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Data e hora
            </label>
            <input
              type="datetime-local"
              required
              value={dataHoraInicio}
              onChange={(e) => setDataHoraInicio(e.target.value)}
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2.5 text-sm text-paper focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1.5">
              Serviços
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {servicos.map((servico) => {
                const marcado = servicosSelecionados.includes(servico.id);
                return (
                  <label
                    key={servico.id}
                    className={`flex items-center justify-between gap-2 rounded-sm border px-3 py-2 text-sm cursor-pointer transition-colors ${
                      marcado
                        ? "bg-brass/15 border-brass text-paper"
                        : "bg-wood-dark border-white/10 text-paper/80 hover:border-white/25"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={marcado}
                        onChange={() => alternarServico(servico.id)}
                        className="accent-brass"
                      />
                      <span>{servico.nome}</span>
                    </span>
                    <span className="text-xs text-paper/60 whitespace-nowrap">
                      {servico.tempo_duracao}min • {formatarMoeda(servico.preco)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {servicosSelecionados.length > 0 && (
            <div className="rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-xs text-paper/80 flex justify-between">
              <span>Duração: {duracaoTotal} min</span>
              <span className="font-semibold text-brass-light">
                {formatarMoeda(precoTotal)}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={criarAgendamento.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
          >
            <TbPlus size={16} />
            {criarAgendamento.isPending ? "Agendando..." : "Agendar"}
          </button>
        </form>
      </div>

      {/* Lista */}
      <div className="lg:col-span-2 space-y-3">
        {carregando ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Carregando horários...
          </div>
        ) : agendamentos.length === 0 ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Nenhum agendamento encontrado.
          </div>
        ) : (
          agendamentos.map((ag) => (
            <div
              key={ag.id}
              className="rounded-sm bg-wood border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-semibold text-paper">
                    {formatarDataHora(ag.data_hora_inicio)} até{" "}
                    {extrairHora(ag.data_hora_fim)}
                  </span>
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-sm border ${
                      COR_STATUS[ag.status]
                    }`}
                  >
                    {ag.status}
                  </span>
                </div>

                <p className="text-sm text-paper/60">
                  Cliente:{" "}
                  <span className="text-paper">
                    {nomeUsuarioPorId.get(ag.id_cliente) ?? ag.id_cliente}
                  </span>{" "}
                  • Barbeiro:{" "}
                  <span className="text-paper">
                    {nomeUsuarioPorId.get(ag.id_barbeiro) ?? ag.id_barbeiro}
                  </span>
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ag.servicos.map((s) => (
                    <span
                      key={s.id}
                      className="text-xs rounded-sm bg-wood-dark border border-white/10 px-2 py-0.5 text-paper/80"
                    >
                      {s.nome} ({s.tempo_duracao}min)
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ehEquipe && ag.status === "Pendente" && (
                  <button
                    type="button"
                    onClick={() =>
                      atualizarAgendamento.mutate({
                        id: ag.id,
                        dados: { status: "Confirmado" },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-sm bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <TbCheck size={14} />
                    Confirmar
                  </button>
                )}

                {ehEquipe &&
                  (ag.status === "Pendente" || ag.status === "Confirmado") && (
                    <button
                      type="button"
                      onClick={() =>
                        atualizarAgendamento.mutate({
                          id: ag.id,
                          dados: { status: "Concluído" },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-sm bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                    >
                      <TbCheck size={14} />
                      Concluir
                    </button>
                  )}

                {ag.status !== "Cancelado" && ag.status !== "Concluído" && (
                  <button
                    type="button"
                    onClick={() =>
                      atualizarAgendamento.mutate({
                        id: ag.id,
                        dados: { status: "Cancelado" },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-sm bg-bordeaux/40 hover:bg-bordeaux/60 border border-bordeaux-light text-paper px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    <TbX size={14} />
                    Cancelar
                  </button>
                )}

                {ehEquipe && (
                  <button
                    type="button"
                    title="Excluir agendamento"
                    onClick={() => excluirAgendamento.mutate(ag.id)}
                    className="rounded-sm border border-white/15 hover:bg-white/5 text-paper/60 hover:text-paper p-1.5 cursor-pointer"
                  >
                    <TbTrash size={15} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
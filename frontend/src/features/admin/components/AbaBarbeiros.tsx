import { useState } from "react";
import type { FormEvent } from "react";
import { TbCheck, TbDeviceFloppy, TbUserPlus } from "react-icons/tb";
import { extrairMensagemErro } from "../../../lib/api";
import { useAtualizarUsuario, useCriarBarbeiro } from "../../auth/auth.api";
import type { Usuario } from "../../auth/auth.types";

interface AbaBarbeirosProps {
  barbeiros: Usuario[];
  carregando: boolean;
}

function CardEscala({ barbeiro }: { barbeiro: Usuario }) {
  const atualizarUsuario = useAtualizarUsuario();

  const [expediente, setExpediente] = useState(
    barbeiro.horario_expediente ?? ""
  );
  const [folga, setFolga] = useState(barbeiro.dias_folga ?? "");
  const [salvo, setSalvo] = useState(false);

  function handleSalvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSalvo(false);

    atualizarUsuario.mutate(
      {
        id: barbeiro.id,
        dados: {
          horario_expediente: expediente.trim(),
          dias_folga: folga.trim(),
        },
      },
      { onSuccess: () => setSalvo(true) }
    );
  }

  return (
    <form
      onSubmit={handleSalvar}
      className="rounded-sm bg-wood border border-white/10 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-paper">{barbeiro.nome}</h3>
          <p className="text-xs text-paper/60">
            {barbeiro.email}
            {barbeiro.telefone ? ` • ${barbeiro.telefone}` : ""}
          </p>
        </div>

        {salvo && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-sm px-2.5 py-1">
            <TbCheck size={14} />
            Escala salva
          </span>
        )}
      </div>

      {atualizarUsuario.isError && (
        <div className="rounded-sm border border-bordeaux-light bg-bordeaux/30 px-3 py-2 text-sm text-paper">
          {extrairMensagemErro(atualizarUsuario.error)}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-paper/70 mb-1">
            Horário de expediente
          </label>
          <input
            type="text"
            value={expediente}
            onChange={(e) => {
              setExpediente(e.target.value);
              setSalvo(false);
            }}
            placeholder="09:00 às 19:00"
            className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
          />
        </div>

        <div>
          <label className="block text-xs text-paper/70 mb-1">
            Dias de folga
          </label>
          <input
            type="text"
            value={folga}
            onChange={(e) => {
              setFolga(e.target.value);
              setSalvo(false);
            }}
            placeholder="Domingo, Segunda"
            className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={atualizarUsuario.isPending}
          className="inline-flex items-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold px-4 py-2 text-xs transition-colors cursor-pointer"
        >
          <TbDeviceFloppy size={15} />
          {atualizarUsuario.isPending ? "Salvando..." : "Salvar escala"}
        </button>
      </div>
    </form>
  );
}

export function AbaBarbeiros({ barbeiros, carregando }: AbaBarbeirosProps) {
  const criarBarbeiro = useCriarBarbeiro();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [telefone, setTelefone] = useState("");
  const [expediente, setExpediente] = useState("");
  const [folga, setFolga] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  function handleCriar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    criarBarbeiro.mutate(
      {
        nome: nome.trim(),
        email: email.trim(),
        senha,
        ...(telefone.trim() ? { telefone: telefone.trim() } : {}),
        ...(expediente.trim() ? { horario_expediente: expediente.trim() } : {}),
        ...(folga.trim() ? { dias_folga: folga.trim() } : {}),
      },
      {
        onSuccess: () => {
          setNome("");
          setEmail("");
          setSenha("");
          setTelefone("");
          setExpediente("");
          setFolga("");
        },
        onError: (err) => setErro(extrairMensagemErro(err)),
      }
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Cadastro de Barbeiro (restrito ao Admin) */}
      <div className="lg:col-span-1 rounded-sm bg-wood border border-white/10 p-6 h-fit">
        <h2 className="font-display text-xl text-paper mb-4">Novo barbeiro</h2>

        {erro && (
          <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-3.5 py-2.5 text-sm text-paper">
            {erro}
          </div>
        )}

        <form onSubmit={handleCriar} className="space-y-3.5">
          <div>
            <label className="block text-sm text-paper/80 mb-1">Nome</label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Jonas Almeida"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="barbeiro@cordeiro.com"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-paper/80 mb-1">Senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
              />
            </div>

            <div>
              <label className="block text-sm text-paper/80 mb-1">
                Telefone
              </label>
              <input
                type="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="47999990000"
                className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1">
              Expediente
            </label>
            <input
              type="text"
              value={expediente}
              onChange={(e) => setExpediente(e.target.value)}
              placeholder="09:00 às 19:00"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-sm text-paper/80 mb-1">
              Dias de folga
            </label>
            <input
              type="text"
              value={folga}
              onChange={(e) => setFolga(e.target.value)}
              placeholder="Domingo, Segunda"
              className="w-full rounded-sm bg-wood-dark border border-white/10 px-3 py-2 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
            />
          </div>

          <button
            type="submit"
            disabled={criarBarbeiro.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
          >
            <TbUserPlus size={16} />
            {criarBarbeiro.isPending ? "Cadastrando..." : "Cadastrar barbeiro"}
          </button>
        </form>
      </div>

      {/* Escalas */}
      <div className="lg:col-span-2 space-y-3">
        {carregando ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Carregando barbeiros...
          </div>
        ) : barbeiros.length === 0 ? (
          <div className="rounded-sm bg-wood border border-white/10 p-8 text-center text-sm text-paper/60">
            Nenhum barbeiro cadastrado ainda.
          </div>
        ) : (
          barbeiros.map((barbeiro) => (
            <CardEscala key={barbeiro.id} barbeiro={barbeiro} />
          ))
        )}
      </div>
    </div>
  );
}
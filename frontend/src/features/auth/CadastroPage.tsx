import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import {
  FiCalendar,
  FiClock,
  FiLock,
  FiMail,
  FiPhone,
  FiScissors,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { extrairMensagemErro } from "../../lib/api";
import { useAuth } from "./AuthContext";
import { useCadastro } from "./auth.api";
import type { NovoUsuario, TipoAcesso } from "./auth.types";

const PERFIS: TipoAcesso[] = ["Cliente", "Barbeiro", "Administrador"];

export function CadastroPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const cadastroMutation = useCadastro();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [tipoAcesso, setTipoAcesso] = useState<TipoAcesso>("Cliente");
  const [telefone, setTelefone] = useState("");
  const [horarioExpediente, setHorarioExpediente] = useState("");
  const [diasFolga, setDiasFolga] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: NovoUsuario = {
      nome: nome.trim(),
      email: email.trim(),
      senha,
      tipo_acesso: tipoAcesso,
    };

    if (telefone.trim()) {
      payload.telefone = telefone.trim();
    }

    if (tipoAcesso === "Barbeiro") {
      if (horarioExpediente.trim()) {
        payload.horario_expediente = horarioExpediente.trim();
      }
      if (diasFolga.trim()) {
        payload.dias_folga = diasFolga.trim();
      }
    }

    cadastroMutation.mutate(payload, {
      onSuccess: () => {
        navigate("/login", {
          replace: true,
          state: {
            mensagemSucesso: "Conta criada com sucesso! Faça login para entrar.",
          },
        });
      },
    });
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3">
            <FiScissors className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Criar conta</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Cadastre-se como Cliente, Barbeiro ou Administrador
          </p>
        </div>

        {cadastroMutation.isError && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {extrairMensagemErro(cadastroMutation.error)}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">
              Tipo de acesso
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PERFIS.map((perfil) => {
                const ativo = tipoAcesso === perfil;
                return (
                  <button
                    key={perfil}
                    type="button"
                    onClick={() => setTipoAcesso(perfil)}
                    className={`rounded-lg py-2 px-3 text-sm font-medium border transition cursor-pointer ${
                      ativo
                        ? "bg-amber-500/15 border-amber-500 text-amber-400"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    {perfil}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="nome"
              className="block text-sm font-medium text-zinc-300 mb-1.5"
            >
              Nome completo
            </label>
            <div className="relative">
              <FiUser className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Lucas Barbeiro"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <FiMail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="telefone"
                className="block text-sm font-medium text-zinc-300 mb-1.5"
              >
                Telefone
              </label>
              <div className="relative">
                <FiPhone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="telefone"
                  type="tel"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="48999990000"
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="senha"
              className="block text-sm font-medium text-zinc-300 mb-1.5"
            >
              Senha
            </label>
            <div className="relative">
              <FiLock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="senha"
                type="password"
                required
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {tipoAcesso === "Barbeiro" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-800">
              <div>
                <label
                  htmlFor="horario_expediente"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Horário de expediente
                </label>
                <div className="relative">
                  <FiClock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="horario_expediente"
                    type="text"
                    value={horarioExpediente}
                    onChange={(e) => setHorarioExpediente(e.target.value)}
                    placeholder="09:00 às 19:00"
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dias_folga"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Dias de folga
                </label>
                <div className="relative">
                  <FiCalendar className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="dias_folga"
                    type="text"
                    value={diasFolga}
                    onChange={(e) => setDiasFolga(e.target.value)}
                    placeholder="Domingo, Segunda"
                    className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={cadastroMutation.isPending}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
          >
            <FiUserPlus className="w-4 h-4" />
            {cadastroMutation.isPending ? "Cadastrando..." : "Criar conta"}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-400 mt-6">
          Já possui conta?{" "}
          <Link
            to="/login"
            className="text-amber-400 hover:text-amber-300 font-medium"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  );
}
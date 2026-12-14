import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import {
  TbArrowLeft,
  TbLock,
  TbLogin,
  TbMail,
  TbScissors,
} from "react-icons/tb";
import { extrairMensagemErro } from "../../lib/api";
import { useAuth } from "./AuthContext";
import { useLogin } from "./auth.api";

export function LoginPage() {
  const { isAuthenticated, salvarSessao } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const state = location.state as { mensagemSucesso?: string } | null;
  const mensagemSucesso = state?.mensagemSucesso;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    loginMutation.mutate(
      { email: email.trim(), senha },
      {
        onSuccess: (dados) => {
          salvarSessao(dados);
          navigate("/dashboard", { replace: true });
        },
      },
    );
  }

  return (
    <div className="min-h-screen bg-bg-dark text-paper font-body flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-paper/60 hover:text-brass-light mb-6 transition-colors"
        >
          <TbArrowLeft size={16} />
          Voltar para a página inicial
        </Link>

        <div className="bg-wood border border-white/10 rounded-sm p-8">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-full border border-brass text-brass flex items-center justify-center mb-4">
              <TbScissors size={22} />
            </div>
            <h1 className="font-display text-3xl text-paper">
              Barbearia{" "}
              <span className="italic text-brass-light">Cordeiro</span>
            </h1>
            <p className="text-sm text-paper/60 mt-2">
              Acesse sua conta para gerenciar horários e serviços
            </p>
          </div>

          {mensagemSucesso && (
            <div className="mb-4 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {mensagemSucesso}
            </div>
          )}

          {loginMutation.isError && (
            <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-4 py-3 text-sm text-paper">
              {extrairMensagemErro(loginMutation.error)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm text-paper/80 mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <TbMail
                  size={18}
                  className="text-paper/40 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-sm bg-wood-dark border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="senha"
                className="block text-sm text-paper/80 mb-1.5"
              >
                Senha
              </label>
              <div className="relative">
                <TbLock
                  size={18}
                  className="text-paper/40 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="senha"
                  type="password"
                  required
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-sm bg-wood-dark border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-3 px-4 text-sm transition-colors cursor-pointer"
            >
              <TbLogin size={18} />
              {loginMutation.isPending ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <p className="text-center text-sm text-paper/60 mt-6 pt-6 border-t border-white/10">
            Ainda não tem cadastro?{" "}
            <Link
              to="/cadastro"
              className="text-brass-light hover:text-brass font-medium"
            >
              Criar conta de cliente
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

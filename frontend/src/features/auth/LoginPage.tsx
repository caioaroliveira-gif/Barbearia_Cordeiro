import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { FiLock, FiLogIn, FiMail, FiScissors } from "react-icons/fi";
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
      }
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3">
            <FiScissors className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Barbearia Cordeiro
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Entre com sua conta para acessar o sistema
          </p>
        </div>

        {mensagemSucesso && (
          <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {mensagemSucesso}
          </div>
        )}

        {loginMutation.isError && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {extrairMensagemErro(loginMutation.error)}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg bg-zinc-950 border border-zinc-800 pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-zinc-950 font-semibold py-2.5 px-4 text-sm transition cursor-pointer"
          >
            <FiLogIn className="w-4 h-4" />
            {loginMutation.isPending ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-400 mt-6">
          Ainda não tem conta?{" "}
          <Link
            to="/cadastro"
            className="text-amber-400 hover:text-amber-300 font-medium"
          >
            Criar cadastro
          </Link>
        </p>
      </div>
    </div>
  );
}
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import {
  TbArrowLeft,
  TbLock,
  TbMail,
  TbPhone,
  TbScissors,
  TbUser,
  TbUserPlus,
} from "react-icons/tb";
import { extrairMensagemErro } from "../../lib/api";
import { useAuth } from "./AuthContext";
import { useCadastro } from "./auth.api";

export function CadastroPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const cadastroMutation = useCadastro();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    cadastroMutation.mutate(
      {
        nome: nome.trim(),
        email: email.trim(),
        senha,
        ...(telefone.trim() ? { telefone: telefone.trim() } : {}),
      },
      {
        onSuccess: () => {
          navigate("/login", {
            replace: true,
            state: {
              mensagemSucesso:
                "Cadastro realizado com sucesso! Faça login para agendar.",
            },
          });
        },
      }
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
              Criar <span className="italic text-brass-light">cadastro</span>
            </h1>
            <p className="text-sm text-paper/60 mt-2">
              Crie sua conta de cliente para agendar seus horários
            </p>
          </div>

          {cadastroMutation.isError && (
            <div className="mb-4 rounded-sm border border-bordeaux-light bg-bordeaux/30 px-4 py-3 text-sm text-paper">
              {extrairMensagemErro(cadastroMutation.error)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="nome"
                className="block text-sm text-paper/80 mb-1.5"
              >
                Nome completo
              </label>
              <div className="relative">
                <TbUser
                  size={18}
                  className="text-paper/40 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="nome"
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full rounded-sm bg-wood-dark border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
                />
              </div>
            </div>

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
                htmlFor="telefone"
                className="block text-sm text-paper/80 mb-1.5"
              >
                Telefone / WhatsApp
              </label>
              <div className="relative">
                <TbPhone
                  size={18}
                  className="text-paper/40 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="telefone"
                  type="tel"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(47) 99999-0000"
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
                  minLength={6}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className="w-full rounded-sm bg-wood-dark border border-white/10 pl-10 pr-3.5 py-2.5 text-sm text-paper placeholder-paper/30 focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cadastroMutation.isPending}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-sm bg-brass hover:bg-brass-light disabled:opacity-60 text-ink font-semibold py-3 px-4 text-sm transition-colors cursor-pointer"
            >
              <TbUserPlus size={18} />
              {cadastroMutation.isPending ? "Cadastrando..." : "Criar conta"}
            </button>
          </form>

          <p className="text-center text-sm text-paper/60 mt-6 pt-6 border-t border-white/10">
            Já possui conta?{" "}
            <Link
              to="/login"
              className="text-brass-light hover:text-brass font-medium"
            >
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
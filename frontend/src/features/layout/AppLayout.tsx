import { NavLink, Outlet } from "react-router";
import { FiGrid, FiLogOut, FiScissors, FiSettings } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";

export function AppLayout() {
  const { usuario, logout } = useAuth();
  const ehEquipe =
    usuario?.tipo_acesso === "Administrador" ||
    usuario?.tipo_acesso === "Barbeiro";

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
        : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 border border-transparent"
    }`;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-900/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <FiScissors className="w-5 h-5" />
              </div>
              <span className="font-bold tracking-tight hidden sm:inline">
                Barbearia Cordeiro
              </span>
            </div>

            <nav className="flex items-center gap-1.5">
              <NavLink to="/dashboard" className={linkClass}>
                <FiGrid className="w-4 h-4" />
                Dashboard
              </NavLink>

              {ehEquipe && (
                <NavLink to="/admin" className={linkClass}>
                  <FiSettings className="w-4 h-4" />
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium leading-tight">
                {usuario?.nome}
              </p>
              <p className="text-xs text-zinc-400">{usuario?.tipo_acesso}</p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 hover:bg-zinc-800 px-3 py-2 text-sm text-zinc-200 transition cursor-pointer"
            >
              <FiLogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
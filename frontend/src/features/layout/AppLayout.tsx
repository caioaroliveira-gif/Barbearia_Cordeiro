import { Link, NavLink, Outlet } from "react-router";
import { CiCircleRemove } from "react-icons/ci";
import {
  TbHome,
  TbLayoutDashboard,
  TbLogout,
  TbSettings,
} from "react-icons/tb";
import { useAuth } from "../auth/AuthContext";

export function AppLayout() {
  const { usuario, logout } = useAuth();
  const ehAdmin = usuario?.tipo_acesso === "Administrador";

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-sm px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-brass/15 text-brass-light border border-brass/40"
        : "text-paper/70 hover:text-paper hover:bg-white/5 border border-transparent"
    }`;

  return (
    <div className="min-h-screen bg-bg-dark text-paper font-body flex flex-col">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-bg-dark/95 backdrop-blur">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <CiCircleRemove size={28} color="#D9B876" />
              <span className="font-display text-lg text-paper hidden sm:inline">
                Barbearia{" "}
                <span className="text-brass-light italic">Cordeiro</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1.5">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-sm px-3 py-2 text-sm text-paper/70 hover:text-paper hover:bg-white/5 transition-colors"
              >
                <TbHome size={16} />
                <span className="hidden md:inline">Início</span>
              </Link>

              <NavLink to="/dashboard" className={linkClass}>
                <TbLayoutDashboard size={16} />
                Dashboard
              </NavLink>

              {ehAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <TbSettings size={16} />
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-paper leading-tight">
                {usuario?.nome}
              </p>
              <p className="text-xs text-brass-light">{usuario?.tipo_acesso}</p>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-sm border border-white/15 hover:border-brass/50 px-3 py-2 text-sm text-paper/80 hover:text-paper transition-colors cursor-pointer"
            >
              <TbLogout size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
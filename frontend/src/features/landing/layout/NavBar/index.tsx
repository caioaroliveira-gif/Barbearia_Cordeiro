import { Link } from "react-router";
import { CiCircleRemove } from "react-icons/ci";
import { useAuth } from "../../../auth/AuthContext";
import Button from "../../components/UI/Button";

export default function NavBar() {
  const { isAuthenticated } = useAuth();

  return (
    <header id="header" className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 md:px-20 border-b border-white/10 bg-bg-dark font-body">
      <Link to="/" className="flex gap-2 items-center">
        <CiCircleRemove size={30} color="#D9B876" />
        <span className="font-display text-lg text-paper">
          Barbearia <span className="text-brass-light italic">Cordeiro</span>
        </span>
      </Link>

      <nav className="hidden lg:block">
        <ul className="flex items-center gap-8 text-sm text-paper/80">
          <li>
            <a href="#servicos" className="hover:text-brass-light transition-colors">
              Serviços
            </a>
          </li>
          <li>
            <a href="#equipe" className="hover:text-brass-light transition-colors">
              Equipe
            </a>
          </li>
          <li>
            <a href="#ambiente" className="hover:text-brass-light transition-colors">
              Galeria
            </a>
          </li>
          <li>
            <a href="#depoimentos" className="hover:text-brass-light transition-colors">
              Depoimentos
            </a>
          </li>
          <li>
            <a href="#localizacao" className="hover:text-brass-light transition-colors">
              Localização
            </a>
          </li>
        </ul>
      </nav>

      <div className="flex items-center gap-4">
        {!isAuthenticated && (
          <Link
            to="/login"
            className="text-sm text-paper/80 hover:text-brass-light transition-colors"
          >
            Entrar
          </Link>
        )}

        <Button
          text={isAuthenticated ? "Meu Painel" : "Agendar Horário"}
          text_color="text-[#130e0b]"
          background_color="bg-brass hover:bg-brass-light rounded-sm"
          link={isAuthenticated ? "/dashboard" : "/login"}
        />
      </div>
    </header>
  );
}
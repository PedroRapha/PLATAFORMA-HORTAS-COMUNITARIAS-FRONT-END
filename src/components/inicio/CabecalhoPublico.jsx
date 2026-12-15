import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IconeFechar, IconeMenu } from "./IconesInicio.jsx";
import { LIGACOES } from "./conteudosInicio.js";
import { IconeRebento } from "../gerais/Icones.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { usePapeis } from "../../context/PapelContext.jsx";
import { paginaInicial } from "../autenticacao/paginaInicial.js";

export default function CabecalhoPublico() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [deslizou, setDeslizou] = useState(false);
  const { token } = useAuth();
  const { perfilAtual } = usePapeis();
  const [seccaoAtiva, setSeccaoAtiva] = useState(() =>
    window.location.hash.slice(1),
  );

  // Com sessão, "Entrar" leva à página do perfil; sem sessão, ao login
  const destino = token ? paginaInicial(perfilAtual) : "/login";

  // Uma sombra leve só depois de começar a deslizar (no topo fica mais limpo)
  useEffect(() => {
    const verificar = () => setDeslizou(window.scrollY > 8);
    verificar();
    window.addEventListener("scroll", verificar, { passive: true });
    return () => window.removeEventListener("scroll", verificar);
  }, []);

  // O menu do telemóvel fecha com a tecla Esc
  useEffect(() => {
    if (!menuAberto) return;
    const aoTeclar = (e) => e.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [menuAberto]);

  const fechar = () => setMenuAberto(false);

  return (
    // Branco, com uma linha por baixo; ao deslizar, ganha também uma sombra leve
    <header
      className={`sticky top-0 z-40 border-b border-contorno bg-superficie/95 backdrop-blur transition-shadow ${deslizou ? "shadow-sm" : ""}`}
    >
      {/* Três colunas no computador: logótipo | ligações ao centro | botões.
          As colunas das pontas têm a mesma largura (1fr), por isso as ligações ficam mesmo no meio. */}
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <a
          href="#topo"
          onClick={fechar}
          aria-label="Colheita Ativa, voltar ao início"
          className="justify-self-start rounded-controle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-cartao bg-suave text-principal">
            <IconeRebento className="h-6 w-6" />
          </span>
        </a>

        {/* Ligações às secções, ao centro (computador) */}
        <nav aria-label="Secções da página" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {LIGACOES.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={() => setSeccaoAtiva(l.id)}
                  aria-current={seccaoAtiva === l.id ? "true" : undefined}
                  className={`rounded-controle px-3 py-2 text-sm transition-colors ${
                    seccaoAtiva === l.id
                      ? "bg-suave font-semibold text-principal"
                      : "text-secundario hover:bg-suave hover:text-texto"
                  }`}
                >
                  {l.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {/* Computador: botão; com sessão, o texto deixa claro que já está autenticado */}
          <Link to={destino} className="botao-secundario hidden sm:inline-flex">
            {token ? "Entrar na plataforma" : "Entrar"}
          </Link>

          {/* Telemóvel: só texto, para caber ao lado do menu */}
          <Link
            to={destino}
            className="rounded-controle px-3 py-2 text-sm font-semibold text-principal hover:bg-suave sm:hidden"
          >
            Entrar
          </Link>

          {/* Criar conta só para quem ainda não tem sessão */}
          {!token && (
            <Link
              to="/registo"
              className="botao-principal hidden sm:inline-flex"
            >
              Criar conta
            </Link>
          )}

          {/* Botão do menu (telemóvel e tablet) */}
          <button
            type="button"
            onClick={() => setMenuAberto((a) => !a)}
            aria-expanded={menuAberto}
            aria-controls="menu-publico"
            aria-label={menuAberto ? "Fechar o menu" : "Abrir o menu"}
            className="flex h-11 w-11 items-center justify-center rounded-controle text-texto hover:bg-suave lg:hidden"
          >
            {menuAberto ? (
              <IconeFechar className="h-6 w-6" />
            ) : (
              <IconeMenu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* O menu do telemóvel: desce por baixo do cabeçalho */}
      {menuAberto && (
        <nav
          id="menu-publico"
          aria-label="Secções da página"
          className="border-t border-contorno bg-superficie px-4 pb-5 pt-2 sm:px-6 lg:hidden"
        >
          <ul className="divide-y divide-contorno">
            {LIGACOES.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={fechar}
                  aria-current={seccaoAtiva === l.id ? "true" : undefined}
                  className={`flex min-h-12 items-center border-l-2 pl-3 text-base transition-colors ${
                    seccaoAtiva === l.id
                      ? "border-principal font-semibold text-principal"
                      : "border-transparent text-texto hover:text-principal"
                  }`}
                >
                  {l.texto}
                </a>
              </li>
            ))}
          </ul>

          {/* Criar conta só para quem ainda não tem sessão */}
          {!token && (
            <Link
              to="/registo"
              onClick={fechar}
              className="botao-principal mt-4 w-full sm:hidden"
            >
              Criar conta
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}

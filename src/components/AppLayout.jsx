// src/components/AppLayout.jsx
// Estrutura das páginas com sessão iniciada: menu lateral + barra de topo + conteúdo.
// Em computadores o menu está sempre visível; em telemóveis e tablets abre com o botão ☰.
import { useEffect, useState } from 'react';
import {
  IconeMenu,
} from './Icones.jsx';
import NavBar from './NavBar/NavBar.jsx';

export default function AppLayout({ titulo, etiqueta, utilizador, aoSair, children }) {
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    if (!menuAberto) return;

    const fecharComEsc = (e) => {
      if (e.key === 'Escape') setMenuAberto(false);
    };

    window.addEventListener('keydown', fecharComEsc);
    return () => window.removeEventListener('keydown', fecharComEsc);
  }, [menuAberto]);

  return (
    <div className="flex min-h-screen bg-[#f4f6f2] text-[#1f2a22]">
      {/* Fundo escuro por trás do menu aberto (só telemóveis e tablets) */}
      {menuAberto && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={() => setMenuAberto(false)}
          aria-hidden="true"
        />
      )}

      {/* Menu lateral */}
      <NavBar
        utilizador={utilizador}
        aoSair={aoSair}
        menuAberto={menuAberto}
        aoFechar={() => setMenuAberto(false)}
      />

      {/* Coluna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#e5e9e3] bg-white px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              className="-ml-2 rounded-md p-2 text-[#3c4740] hover:bg-[#f3f6f1] lg:hidden"
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
            >
              <IconeMenu tamanho={20} />
            </button>
            <div className="min-w-0 leading-tight">
              <p className="hidden truncate text-xs text-[#6b766d] sm:block">
                Plataforma de Gestão de Hortas Comunitárias
              </p>
              <p className="truncate text-sm font-semibold sm:mt-1">{titulo}</p>
            </div>
          </div>

          {etiqueta && (
            <span className="shrink-0 rounded-full bg-[#eef1ec] px-3 py-1 text-xs text-[#5c685f]">
              {etiqueta}
            </span>
          )}
        </header>

        <main className="flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

// src/components/AppLayout.jsx
// Estrutura das páginas com sessão iniciada: menu lateral + barra de topo + conteúdo.
// Em computadores o menu está sempre visível; em telemóveis e tablets abre com o botão ☰.
import { useEffect, useState } from 'react';
import NavBar from './NavBar.jsx';
import Header from './Header.jsx';

export default function AppLayout({ caminhoAtual, etiqueta, utilizador, aoSair, children }) {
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
        {/* Cabeçalho */}
        <Header
          caminhoAtual={caminhoAtual}
          etiqueta={etiqueta}
          utilizador={utilizador}
          menuAberto={menuAberto}
          aoAbrirMenu={() => setMenuAberto(true)}
        />

        {/* Conteúdo principal */}

        <main className="flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

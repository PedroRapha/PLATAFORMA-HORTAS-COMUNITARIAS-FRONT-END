// src/components/AppLayout.jsx
// Estrutura das páginas com sessão iniciada: menu lateral + barra de topo + conteúdo.
// Em computadores o menu está sempre visível; em telemóveis e tablets abre com o botão ☰.
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  IconeRebento,
  IconePrancheta,
  IconePessoa,
  IconeSair,
  IconeMenu,
  IconeFechar,
} from './Icones.jsx';

const ligacoes = [
  { para: '/painel', texto: 'Candidaturas', Icone: IconePrancheta },
  { para: '/conta', texto: 'Conta', Icone: IconePessoa },
];

// "Sofia Martins" → "SM"
const iniciais = (nome = '') => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
};

export default function AppLayout({ titulo, etiqueta, utilizador, aoSair, children }) {
  const [menuAberto, setMenuAberto] = useState(false);

  // Fecha o menu com a tecla Esc
  useEffect(() => {
    if (!menuAberto) return;
    const fecharComEsc = (e) => e.key === 'Escape' && setMenuAberto(false);
    window.addEventListener('keydown', fecharComEsc);
    return () => window.removeEventListener('keydown', fecharComEsc);
  }, [menuAberto]);

  const nome = utilizador?.nomeCompleto ?? '';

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
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#e5e9e3] bg-white px-4 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:translate-x-0 ${
          menuAberto ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
        }`}
        aria-label="Menu principal"
      >
        <div className="flex items-center justify-between px-1">
          <Link to="/painel" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e7eee4] text-[#3f6b4c]">
              <IconeRebento />
            </span>
            <span className="text-lg font-medium">Colheita Ativa</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuAberto(false)}
            className="rounded-md p-2 text-[#5c685f] hover:bg-[#f3f6f1] lg:hidden"
            aria-label="Fechar menu"
          >
            <IconeFechar />
          </button>
        </div>

        <div className="mt-8 px-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#6b766d]">Perfil</p>
          <p className="mt-1 text-sm font-semibold">Utilizador com Conta</p>
        </div>

        <nav className="mt-6 space-y-1">
          {ligacoes.map(({ para, texto, Icone }) => (
            <NavLink
              key={para}
              to={para}
              onClick={() => setMenuAberto(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-[#e7eee4] font-semibold text-[#2f5a3c]'
                    : 'text-[#3c4740] hover:bg-[#f3f6f1]'
                }`
              }
            >
              <Icone />
              {texto}
            </NavLink>
          ))}
        </nav>

        {/* Utilizador e terminar sessão, no fundo do menu */}
        <div className="mt-auto space-y-4 px-1 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e7eee4] text-xs font-semibold text-[#2f5a3c]">
              {iniciais(nome)}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{nome}</span>
              <span className="text-xs text-[#6b766d]">Sessão iniciada</span>
            </span>
          </div>
          <button
            type="button"
            onClick={aoSair}
            className="flex items-center gap-3 rounded-md py-2 text-sm text-[#3c4740] hover:text-[#1f2a22]"
          >
            <IconeSair />
            Terminar sessão
          </button>
        </div>
      </aside>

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

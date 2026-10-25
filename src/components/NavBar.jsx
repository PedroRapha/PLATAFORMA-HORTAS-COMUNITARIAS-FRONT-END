//Menu lateral com links para as páginas do painel de utilizador. Em computadores está sempre visível; em telemóveis e tablets abre com o botão ☰.
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { usePapeis } from '../context/PapelContext.jsx';
import PapelModal from './PapelModal.jsx';
import {
    IconeRebento,
    IconePrancheta,
    IconePessoa,
    IconeSair,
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

export default function NavBar({ utilizador, aoSair, menuAberto, aoFechar }) {
    const navigate = useNavigate();
    const { perfilAtual, podeTrocarPerfil } = usePapeis();
    const [aTrocarPerfil, setATrocarPerfil] = useState(false);


    const nome = utilizador?.nomeCompleto ?? '';

    return (
        <>
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#D8DED6] bg-white px-5 pt-7.5 pb-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:translate-x-0 ${menuAberto ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible'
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
                        onClick={aoFechar}
                        className="rounded-md p-2 text-[#5c685f] hover:bg-[#f3f6f1] lg:hidden"
                        aria-label="Fechar menu"
                    >
                        <IconeFechar />
                    </button>
                </div>

                <div className="mt-8 px-1">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-[#6b766d]">Perfil</p>
                    <button
                        type="button"
                        disabled={!podeTrocarPerfil}
                        aria-haspopup={podeTrocarPerfil ? "dialog" : undefined}
                        onClick={() => {
                            if (!podeTrocarPerfil) return;

                            aoFechar();
                            setATrocarPerfil(true);
                        }}
                        className={`mt-3 flex w-full items-center justify-between rounded-lg border border-[#D8DED6] bg-[#f4f6f2] p-3 text-left ${podeTrocarPerfil ? 'cursor-pointer hover:bg-[#e7eee4]' : 'cursor-default'}`}
                    >
                        <span>
                            <span className="block text-sm font-semibold">{perfilAtual?.papel.nome ?? 'Utilizador com Conta'}</span>
                            {perfilAtual && (
                                <span className="mt-1 block text-xs text-[#5c685f]">{perfilAtual.horta?.nome ??
                                    'Administração da Plataforma'}</span>
                            )}

                            {podeTrocarPerfil && (
                                <span className="mt-2 block text-xs text-[#3f6b4c]">Trocar perfil</span>
                            )}
                        </span>

                        {podeTrocarPerfil && (
                            <span aria-hidden="true">▾</span>
                        )}
                    </button>
                </div>

                <nav className="mt-6 space-y-1">
                    {ligacoes.map(({ para, texto, Icone }) => (
                        <NavLink
                            key={para}
                            to={para}
                            onClick={aoFechar}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${isActive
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

            <PapelModal
                aberto={aTrocarPerfil && podeTrocarPerfil}
                aoFechar={() => setATrocarPerfil(false)}
                aoConfirmar={() => {
                    setATrocarPerfil(false);
                    navigate('/painel', { replace: true });
                }} />
        </>
    );
}
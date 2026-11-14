import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { usePapeis } from "../../context/PapelContext.jsx";
import PapelModal from "../autenticacao/PapelModal.jsx";
import {
  IconeRebento,
  IconePrancheta,
  IconePessoa,
  IconeSair,
  IconeFechar,
  IconeMapaPin,
  IconeCaixaEntrada
} from "../gerais/Icones.jsx";

// "Sofia Martins" → "SM"
const iniciais = (nome = "") => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
};

// Ligações do Administrador (fixas: são iguais para todos os Administradores)
const ligacoesAdmin = [
  { para: "/hortas", texto: "Hortas", Icone: IconeMapaPin },
];

// Ligações de TODOS os perfis (ações comuns do Utilizador com Conta)
const LIGACOES_COMUNS = [
  { para: "/candidaturas", texto: "Minhas candidaturas", Icone: IconePrancheta },
  { para: "/conta", texto: "Conta", Icone: IconePessoa },
];

export default function NavBar({ menuAberto, aoFechar }) {
  const { utilizador, terminarSessao: aoSair } = useAuth();

  const navigate = useNavigate();
  const { perfilAtual, podeTrocarPerfil } = usePapeis();
  const [aTrocarPerfil, setATrocarPerfil] = useState(false);

  const nome = utilizador?.nomeCompleto ?? "";

  const abreviacao = perfilAtual?.papel?.abreviacao;

  // O Gestor vai diretamente à horta do perfil escolhido
  const ligacoesGestor = perfilAtual?.horta?.id
    ? [
        {
          para: `/hortas/${perfilAtual.horta.id}/talhoes`,
          texto: "A minha horta",
          Icone: IconeMapaPin,
        },
        { para: `/hortas/${perfilAtual.horta.id}/candidaturas`, texto: 'Avaliar Candidaturas', Icone: IconeCaixaEntrada },
      ]
    : [];

  // Um UT só existe no front-end quando tem atribuição, então não precisa da validação prévia
  const ligacoesUtilizadorDeTalhao = [
      { para: "/meus-talhoes", texto: "Meus talhões", Icone: IconeRebento },
  ]

  // As ligações próprias do perfil escolhido (os outros perfis não têm)
  const ligacoesDoPerfil =
    abreviacao === "ADM"
      ? ligacoesAdmin
      : abreviacao === "GES"
        ? ligacoesGestor
        : abreviacao === "UT"
          ? ligacoesUtilizadorDeTalhao
          : [];

  // As do perfil, seguidas das comuns a todos
  const ligacoes = [...ligacoesDoPerfil, ...LIGACOES_COMUNS];

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-contorno bg-superficie px-5 pt-7.5 pb-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:translate-x-0 ${
          menuAberto
            ? "visible translate-x-0"
            : "invisible -translate-x-full lg:visible"
        }`}
        aria-label="Menu principal"
      >
        <div className="flex items-center justify-between px-1">
          <Link
            to="/painel"
            onClick={aoFechar}
            className="flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-cartao bg-suave text-principal">
              <IconeRebento />
            </span>
            <span className="text-lg font-medium">Colheita Ativa</span>
          </Link>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-controle p-2 text-secundario hover:bg-suave lg:hidden"
            aria-label="Fechar menu"
          >
            <IconeFechar />
          </button>
        </div>

        {/* Perfil atual (com troca, se houver mais de um) */}
        <div className="mt-8 px-1">
          <p className="text-apoio font-medium uppercase tracking-wide text-secundario">
            Perfil
          </p>
          <button
            type="button"
            disabled={!podeTrocarPerfil}
            aria-haspopup={podeTrocarPerfil ? "dialog" : undefined}
            onClick={() => {
              if (!podeTrocarPerfil) return;
              aoFechar();
              setATrocarPerfil(true);
            }}
            className={`mt-3 flex w-full items-center justify-between rounded-cartao border border-contorno bg-fundo p-3 text-left ${
              podeTrocarPerfil
                ? "cursor-pointer hover:bg-suave"
                : "cursor-default"
            }`}
          >
            <span>
              <span className="block text-sm font-semibold">
                {perfilAtual?.papel?.nome ?? "Utilizador com Conta"}
              </span>
              {perfilAtual?.horta?.nome && (
                <span className="mt-1 block text-apoio text-secundario">
                  {perfilAtual.horta.nome}
                </span>
              )}
            </span>
            {podeTrocarPerfil && <span aria-hidden="true">▾</span>}
          </button>
        </div>

        {/* Ligações do perfil atual.
            O NavLink fica "ativo" também nas subpáginas: /hortas/12 ativa a ligação "Hortas". */}
        <nav className="mt-6 space-y-1">
          {ligacoes.map(({ para, texto, Icone }) => (
            <NavLink
              key={para}
              to={para}
              onClick={aoFechar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-controle px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-suave font-semibold text-principal"
                    : "text-texto hover:bg-suave"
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
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-suave text-apoio font-semibold text-principal">
              {iniciais(nome)}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">
                {nome}
              </span>
              <span className="text-apoio text-secundario">
                Sessão iniciada
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={aoSair}
            className="flex min-h-11 items-center gap-3 rounded-controle text-sm text-secundario transition-colors hover:text-texto"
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
          navigate("/painel", { replace: true });
        }}
      />
    </>
  );
}

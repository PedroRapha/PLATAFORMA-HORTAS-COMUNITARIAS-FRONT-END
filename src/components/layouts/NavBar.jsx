import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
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
  IconePessoas,
} from "../gerais/Icones.jsx";
import { IconeZona, IconeCategoria } from "../zonasRecursos/IconesEspacos.jsx";

import LigacaoMeuTalhao from "./LigacaoMeuTalhao.jsx";

import { listarCandidaturasHorta } from "../../services/candidatura.service.js";
import { IconeReserva } from "../reservas/IconesReservas.jsx";
import SinoNotificacoes from "../notificacoes/SinoNotificacoes.jsx";
import { IconeOcorrencia } from "../ocorrencias/IconesOcorrencias.jsx";
import { paginaInicial } from "../autenticacao/paginaInicial.js";

// "Sofia Martins" → "SM"
const iniciais = (nome = "") => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
};

// O endereço atual está nesta ligação ou numa subpágina dela?
// "/candidaturas/12" pertence a "/candidaturas"; "/hortas/1/candidaturas" NÃO pertence.
const estaEm = (pathname, para) =>
  pathname === para || pathname.startsWith(`${para}/`);

const texto99 = (n) => (n > 99 ? "99+" : n);

export default function NavBar({ menuAberto, aoFechar }) {
  const { utilizador, terminarSessao: aoSair } = useAuth();
  const { pathname } = useLocation();

  const navigate = useNavigate();
  const { perfilAtual, podeTrocarPerfil } = usePapeis();
  const [aTrocarPerfil, setATrocarPerfil] = useState(false);
  const [pendentes, setPendentes] = useState(0);
  const [trocaConfirmada, setTrocaConfirmada] = useState(false);

  const nome = utilizador?.nomeCompleto ?? "";
  const abreviacao = perfilAtual?.papel?.abreviacao;
  const idHortaGestor = abreviacao === "GES" ? perfilAtual?.horta?.id : null;
  const idHortaPerfil = perfilAtual?.horta?.id;

  useEffect(() => {
    if (!trocaConfirmada || !perfilAtual) return;
    setTrocaConfirmada(false);
    setATrocarPerfil(false);
    aoFechar?.(); // fecha o menu no telemóvel, se estiver aberto
    navigate(paginaInicial(perfilAtual), { replace: true });
  }, [trocaConfirmada, perfilAtual, navigate, aoFechar]);

  useEffect(() => {
    if (!idHortaGestor) {
      setPendentes(0);
      return;
    }
    let ativo = true;

    listarCandidaturasHorta(idHortaGestor, { estado: "PENDENTE" })
      .then(
        ({ ok, corpo }) =>
          ativo && ok && setPendentes(corpo.dados.contagem?.PENDENTE ?? 0),
      )
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [idHortaGestor, pathname]);

  const opcoesCandidaturas = [
    ...(idHortaGestor
      ? [
          {
            para: `/hortas/${idHortaGestor}/candidaturas`,
            texto: "Avaliar candidaturas",
            contador: pendentes,
          },
        ]
      : []),
    { para: "/candidaturas", texto: "Minhas candidaturas" },
  ];

  const candidaturas = {
    tipo: "grupo",
    chave: "candidaturas",
    texto: "Candidaturas",
    Icone: IconePrancheta,
    opcoes: opcoesCandidaturas,
  };

  const conta = { para: "/conta", texto: "Conta", Icone: IconePessoa };

  const zonasRecursos = idHortaPerfil
    ? [
        {
          para: `/hortas/${idHortaPerfil}/zonas-recursos`,
          texto: "Zonas e recursos",
          Icone: IconeZona,
        },
      ]
    : [];

  const reservas = idHortaPerfil
    ? {
        tipo: "grupo",
        chave: "reservas",
        texto: "Reservas",
        Icone: IconeReserva,
        opcoes: [
          {
            para: `/hortas/${idHortaPerfil}/reservas/nova`,
            texto: "Nova reserva",
          },
          { para: "/reservas", texto: "Minhas reservas" },
        ],
      }
    : null;

  const minhasAtribuicoes = {
    para: "/minhas-atribuicoes",
    texto: "Minhas atribuições",
    Icone: IconePrancheta,
  };

  const tarefasComuns =
    idHortaPerfil && ['GES', 'COL'].includes(abreviacao)
        ? [{
            para: `/hortas/${idHortaPerfil}/tarefas`,
            texto: abreviacao === 'COL'
                ? 'Minhas tarefas'
                : 'Tarefas comuns',
            Icone: IconePrancheta,
        }]
        : [];

  // ---- As ligações de cada perfil, pela ordem em que aparecem ----
  let ligacoes;
  if (abreviacao === "ADM") {
    ligacoes = [
      { para: "/hortas", texto: "Hortas", Icone: IconeMapaPin },
      {
        para: "/categorias-recursos",
        texto: "Categorias de recursos",
        Icone: IconeCategoria,
      },
      minhasAtribuicoes,
      candidaturas,
      conta,
    ];
  } else if (idHortaGestor) {
    ligacoes = [
      {
        para: `/hortas/${idHortaGestor}/talhoes`,
        texto: "A minha horta",
        Icone: IconeMapaPin,
      },
      ...tarefasComuns,
      minhasAtribuicoes,
      {
        para: `/hortas/${idHortaGestor}/participantes`,
        texto: "Participantes",
        Icone: IconePessoas,
      },
      {
        para: `/hortas/${idHortaGestor}/reservas`,
        texto: "Reservas",
        Icone: IconeReserva,
      },

      ...zonasRecursos,
      {
        para: "/categorias-recursos",
        texto: "Categorias de recursos",
        Icone: IconeCategoria,
      },
      {
        para: `/hortas/${idHortaGestor}/ocorrencias`,
        texto: "Ocorrências",
        Icone: IconeOcorrencia,
      },
      candidaturas,
      conta,
    ];
  } else if (abreviacao === "UT") {
    // Um UT só existe no front-end quando tem atribuição, então não precisa da validação prévia
    ligacoes = [
      {
        tipo: "meu-talhao",
        chave: `meu-talhao-${utilizador?.id}-${idHortaPerfil}`,
      },
      minhasAtribuicoes,
      ...(reservas ? [reservas] : []),
      ...zonasRecursos,
      { para: "/ocorrencias", texto: "Ocorrências", Icone: IconeOcorrencia },
      candidaturas,
      conta,
    ];
  } else {
    ligacoes = [
      ...tarefasComuns,
      minhasAtribuicoes,
      ...zonasRecursos,
      ...(reservas ? [reservas] : []),
      { para: "/ocorrencias", texto: "Ocorrências", Icone: IconeOcorrencia },
      candidaturas,
      conta,
    ];
  }

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-contorno bg-superficie px-5 pt-7.5 pb-6 transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:w-60 lg:translate-x-0 lg:overflow-hidden ${
          menuAberto
            ? "visible translate-x-0"
            : "invisible -translate-x-full lg:visible"
        }`}
        aria-label="Menu principal"
      >
        <div className="flex shrink-0 items-center justify-between px-1">
          <Link
            to={paginaInicial(perfilAtual)}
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
        <div className="mt-8 shrink-0 px-1">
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
        <nav className="mt-6 shrink-0 lg:min-h-0 lg:flex-1 lg:shrink lg:overflow-y-auto">
          <ul className="space-y-1">
            {ligacoes.map((ligacao) => (
              <li key={ligacao.chave ?? ligacao.para}>
                {ligacao.tipo === "meu-talhao" ? (
                  <LigacaoMeuTalhao
                    idHorta={idHortaPerfil}
                    pathname={pathname}
                    aoFechar={aoFechar}
                  />
                ) : ligacao.tipo === "grupo" ? (
                  <GrupoLigacoes
                    grupo={ligacao}
                    pathname={pathname}
                    aoFechar={aoFechar}
                  />
                ) : (
                  <Ligacao {...ligacao} aoFechar={aoFechar} />
                )}
              </li>
            ))}
            <li>
              <SinoNotificacoes comTexto aoClicar={aoFechar} />
            </li>
          </ul>
        </nav>

        {/* Utilizador e terminar sessão, no fundo do menu */}
        <div className="mt-auto shrink-0 space-y-4 px-1 pt-6">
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
        aberto={aTrocarPerfil && podeTrocarPerfil && !trocaConfirmada}
        aoFechar={() => setATrocarPerfil(false)}
        aoConfirmar={() => {
          setTrocaConfirmada(true);
        }}
      />
    </>
  );
}

/* =====================================================================
   Os componentes abaixo ficam FORA do NavBar: um componente criado
   dentro de outro é recriado a cada renderização (o React desaconselha).
   ===================================================================== */

// O círculo com o número (ex.: candidaturas por avaliar)
function Contador({ valor, rotulo }) {
  if (!valor) return null;
  return (
    <span
      aria-label={rotulo}
      className="min-w-5 rounded-full bg-aviso px-1.5 py-0.5 text-center text-apoio font-semibold leading-none text-superficie tabular-nums"
    >
      {texto99(valor)}
    </span>
  );
}

const rotuloPendentes = (n) =>
  n === 1 ? "1 candidatura por avaliar" : `${n} candidaturas por avaliar`;

// Uma ligação simples do menu
function Ligacao({ para, texto, Icone, aoFechar }) {
  return (
    <NavLink
      to={para}
      onClick={aoFechar}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-controle px-3 text-sm transition-colors ${
          isActive
            ? "bg-suave font-semibold text-principal"
            : "text-texto hover:bg-suave"
        }`
      }
    >
      <Icone />
      {texto}
    </NavLink>
  );
}

// Uma entrada que abre e fecha, com opções por baixo (ex.: "Candidaturas")
function GrupoLigacoes({ grupo, pathname, aoFechar }) {
  const { chave, texto, Icone, opcoes } = grupo;

  // Estamos numa das páginas do grupo? (ex.: em "Minhas candidaturas")
  const dentro = opcoes.some((o) => estaEm(pathname, o.para));

  // Começa aberto se já estivermos numa das páginas do grupo
  const [aberto, setAberto] = useState(dentro);

  // Ao entrar numa página do grupo por outro caminho (ex.: um botão no painel), abre-se sozinho
  useEffect(() => {
    if (dentro) setAberto(true);
  }, [dentro]);

  // Só com UMA opção, não vale a pena abrir nada: é uma ligação normal
  if (opcoes.length === 1) {
    return (
      <Ligacao
        para={opcoes[0].para}
        texto={texto}
        Icone={Icone}
        aoFechar={aoFechar}
      />
    );
  }

  const idOpcoes = `menu-${chave}`;
  // Com o grupo fechado, o número das pendentes passa para a entrada principal, para não se perder
  const pendentesEscondidas = aberto
    ? 0
    : opcoes.reduce((soma, o) => soma + (o.contador ?? 0), 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls={idOpcoes}
        className={`flex min-h-11 w-full items-center gap-3 rounded-controle px-3 text-left text-sm transition-colors hover:bg-suave ${
          dentro ? "font-semibold text-principal" : "text-texto"
        }`}
      >
        <Icone />
        <span className="flex-1">{texto}</span>
        <Contador
          valor={pendentesEscondidas}
          rotulo={rotuloPendentes(pendentesEscondidas)}
        />
        {/* A seta roda quando o grupo abre */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-secundario transition-transform duration-200 motion-reduce:transition-none ${
            aberto ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* As opções. "hidden" tira-as do ecrã E do Tab quando o grupo está fechado. */}
      <ul id={idOpcoes} hidden={!aberto} className="mt-1 space-y-1">
        {opcoes.map(({ para, texto: textoOpcao, contador }) => (
          <li key={para}>
            <NavLink
              to={para}
              onClick={aoFechar}
              className={({ isActive }) =>
                `flex min-h-10 items-center gap-2 rounded-controle py-2 pl-11 pr-3 text-sm transition-colors ${
                  isActive
                    ? "bg-suave font-semibold text-principal"
                    : "text-secundario hover:bg-suave hover:text-texto"
                }`
              }
            >
              <span className="flex-1">{textoOpcao}</span>
              <Contador valor={contador} rotulo={rotuloPendentes(contador)} />
            </NavLink>
          </li>
        ))}
      </ul>
    </>
  );
}

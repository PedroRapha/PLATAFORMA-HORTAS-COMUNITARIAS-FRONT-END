// src/components/participantes/CartaoParticipante.jsx
// Um participante da horta: Utilizador de talhão (uma atribuição) ou Colaborador (uma colaboração).
// Recebe o participante já "normalizado" (ver formatosParticipantes.js).
import { Link } from 'react-router-dom';
import { formatarData, referencia } from '../candidaturas/formatosCandidatura.js';
import {
  iniciais,
  formatarArea,
  tempoDecorrido,
  progressoPeriodo,
  situacaoPrazo,
} from './formatosParticipantes.js';
import {
  IconeTalhao,
  IconeColaborador,
  IconeEmail,
  IconeTelefone,
  IconeAviso,
  IconeRenovar,
  IconeSeta,
  IconeRelogio,
} from '../gerais/Icones.jsx';

// As cores de cada papel: o avatar, o selo e a faixa do lado esquerdo
const PAPEIS = {
  UT: {
    nome: 'Utilizador de talhão',
    Icone: IconeTalhao,
    avatar: 'bg-principal text-superficie',
    selo: 'bg-suave text-principal',
    faixa: 'bg-principal',
  },
  COL: {
    nome: 'Colaborador',
    Icone: IconeColaborador,
    avatar: 'bg-sucesso-fundo text-sucesso',
    selo: 'bg-sucesso-fundo text-sucesso',
    faixa: 'bg-sucesso',
  },
};

const COR_PRAZO = {
  erro: { texto: 'text-erro', barra: 'bg-erro', borda: 'border-erro/40', fundo: 'bg-erro-fundo' },
  aviso: { texto: 'text-aviso', barra: 'bg-aviso', borda: 'border-aviso/40', fundo: 'bg-aviso-fundo' },
  normal: { texto: 'text-secundario', barra: 'bg-principal', borda: 'border-contorno', fundo: '' },
};

export default function CartaoParticipante({ participante: p, idHorta, aoTerminar }) {
  const papel = PAPEIS[p.tipo];
  const ativa = p.estado === 'ATIVA';
  const ehUT = p.tipo === 'UT';

  const prazo = ehUT && ativa ? situacaoPrazo(p.diasRestantes) : null;
  const cores = COR_PRAZO[prazo?.nivel ?? 'normal'];
  const progresso = ehUT ? progressoPeriodo(p.dataInicio, p.dataFim) : 0;

  return (
    <article
      aria-label={`${p.pessoa.nomeCompleto}, ${papel.nome}${ativa ? '' : ', terminada'}`}
      className={`relative flex h-full flex-col overflow-hidden rounded-cartao border bg-superficie p-4 pl-5 transition-shadow duration-200 hover:shadow-md sm:pl-6 ${
        prazo ? cores.borda : 'border-contorno'
      }`}
    >
      {/* A faixa colorida identifica o papel à primeira vista; fica cinzenta quando terminou */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${ativa ? papel.faixa : 'bg-contorno'}`}
      />

      {/* ---------- Quem é ---------- */}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            ativa ? papel.avatar : 'bg-fundo text-secundario'
          }`}
        >
          {iniciais(p.pessoa.nomeCompleto)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className={`truncate font-semibold ${ativa ? '' : 'text-secundario'}`}>{p.pessoa.nomeCompleto}</h3>
            {!ativa && (
              <span className="rounded-full border border-contorno bg-fundo px-2 py-0.5 text-apoio font-medium text-secundario">
                Terminada
              </span>
            )}
          </div>

          <span
            className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-apoio font-semibold ${
              ativa ? papel.selo : 'bg-fundo text-secundario'
            }`}
          >
            <papel.Icone className="h-3.5 w-3.5" />
            {papel.nome}
          </span>
        </div>
      </div>

      {/* Contactos: ligações reais (abrem o email e, no telemóvel, a chamada) */}
      <div className="mt-3 flex flex-col gap-1 text-sm">
        <a
          href={`mailto:${p.pessoa.email}`}
          className="flex min-w-0 items-center gap-2 text-secundario hover:text-principal"
        >
          <IconeEmail className="h-4 w-4 shrink-0" />
          <span className="truncate">{p.pessoa.email}</span>
        </a>
        {p.pessoa.telefone && (
          <a href={`tel:${p.pessoa.telefone}`} className="flex items-center gap-2 text-secundario hover:text-principal">
            <IconeTelefone className="h-4 w-4 shrink-0" />
            <span>{p.pessoa.telefone}</span>
          </a>
        )}
      </div>

      {/* ---------- O talhão e o período (Utilizador de talhão) ---------- */}
      {ehUT && (
        <div className="mt-3 rounded-controle bg-fundo px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <IconeTalhao className="h-4 w-4 text-principal" />
              Talhão {p.talhao.nome}
            </span>
            <span className="text-secundario">· {formatarArea(p.talhao.area)}</span>
            {p.renovacoes > 0 && (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-superficie px-2 py-0.5 text-apoio text-secundario">
                <IconeRenovar className="h-3.5 w-3.5" />
                Renovada {p.renovacoes}×
              </span>
            )}
          </div>

          {/* A barra mostra que parte do período já passou */}
          <div className="mt-2.5">
            <div
              role="progressbar"
              aria-label="Período da atribuição já decorrido"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progresso * 100)}
              className="h-2 overflow-hidden rounded-full bg-contorno/60"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
                  ativa ? cores.barra : 'bg-secundario/40'
                }`}
                style={{ width: `${progresso * 100}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-apoio text-secundario tabular-nums">
              <span>{formatarData(p.dataInicio)}</span>
              <span>{formatarData(p.dataFim)}</span>
            </div>
          </div>

          {prazo && (
            <p className={`mt-2 flex items-center gap-1.5 text-sm font-semibold ${cores.texto}`}>
              {prazo.nivel === 'normal' ? <IconeRelogio className="h-4 w-4" /> : <IconeAviso className="h-4 w-4" />}
              {prazo.texto}
            </p>
          )}
          {!ativa && (
            <p className="mt-2 text-sm text-secundario">
              Atribuição terminada{p.motivoTermino ? ` · ${p.motivoTermino}` : ''}
            </p>
          )}
        </div>
      )}

      {/* ---------- Desde quando (Colaborador) ---------- */}
      {!ehUT && (
        <div className="mt-3 rounded-controle bg-fundo px-3 py-2.5 text-sm">
          <p className="flex items-center gap-1.5">
            <IconeRelogio className="h-4 w-4 text-secundario" />
            <span>
              Colabora desde <strong className="font-semibold">{formatarData(p.dataInicio)}</strong>
              {ativa && <span className="text-secundario"> · {tempoDecorrido(p.dataInicio)}</span>}
            </span>
          </p>
          {!ativa && p.dataFim && (
            <p className="mt-1.5 text-secundario">Terminou a {formatarData(p.dataFim)}</p>
          )}
        </div>
      )}

      {/* ---------- Ações ---------- */}
      <div className="mt-auto pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-contorno pt-2">
          {p.idCandidatura ? (
            <Link
              to={`/hortas/${idHorta}/candidaturas/${p.idCandidatura}`}
              className="group inline-flex min-h-10 items-center gap-1.5 rounded-controle text-sm font-semibold text-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal"
            >
              Candidatura {referencia(p.idCandidatura)}
              <IconeSeta className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          ) : (
            <span />
          )}

          {!ehUT && ativa && (
            <button
              type="button"
              onClick={() => aoTerminar(p)}
              className="inline-flex min-h-10 items-center rounded-controle border border-erro/30 px-3 text-sm font-semibold text-erro transition-colors hover:bg-erro-fundo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-erro"
            >
              Terminar colaboração
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

// Um cartão "fantasma" enquanto a lista carrega: a página não salta quando os dados chegam
export function CartaoParticipanteEsqueleto() {
  return (
    <div className="rounded-cartao border border-contorno bg-superficie p-5" aria-hidden="true">
      <div className="flex animate-pulse items-center gap-3 motion-reduce:animate-none">
        <span className="h-12 w-12 rounded-full bg-suave" />
        <span className="flex-1 space-y-2">
          <span className="block h-4 w-2/3 rounded bg-suave" />
          <span className="block h-3 w-1/3 rounded bg-suave" />
        </span>
      </div>
      <div className="mt-5 animate-pulse space-y-2 motion-reduce:animate-none">
        <span className="block h-3 w-3/4 rounded bg-suave" />
        <span className="block h-16 rounded-controle bg-suave" />
      </div>
    </div>
  );
}

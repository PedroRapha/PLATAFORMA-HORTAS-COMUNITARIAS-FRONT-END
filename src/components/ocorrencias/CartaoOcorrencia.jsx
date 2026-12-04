// src/components/ocorrencias/CartaoOcorrencia.jsx
// Uma ocorrência na lista. O cartão inteiro abre o detalhe.
//   modo "minhas" → mostra a horta · modo "gestor" → mostra quem comunicou
// As urgentes por resolver têm uma barra vermelha à esquerda.
import { Link } from 'react-router-dom';
import { IconeSeta } from '../reservas/IconesReservas.jsx';
import { IconeLocal } from './IconesOcorrencias.jsx';
import { SeloEstado, SeloUrgencia } from './SelosOcorrencia.jsx';
import { TIPOS, haQuanto, formatarDataHora, textoLocal } from './formatosOcorrencia.js';

export default function CartaoOcorrencia({ ocorrencia: o, modo = 'minhas' }) {
  const { Icone, curto } = TIPOS[o.tipo] ?? TIPOS.OUTRO;
  const urgenteAberta = o.urgencia === 'ALTA' && o.estado !== 'RESOLVIDA';
  const resolvida = o.estado === 'RESOLVIDA';

  return (
    <li
      className={`group relative flex gap-4 overflow-hidden rounded-cartao border bg-superficie p-4 transition-[border-color,box-shadow] hover:border-principal/40 hover:shadow-md focus-within:border-principal/40 sm:p-5 ${
        urgenteAberta ? 'border-erro/30' : 'border-contorno'
      }`}
    >
      {urgenteAberta && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-erro" />}

      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-controle ${resolvida ? 'bg-fundo text-secundario' : 'bg-suave text-principal'}`}>
        <Icone className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        {/* Referência · tipo · há quanto tempo */}
        <p className="flex flex-wrap items-center gap-x-2 text-apoio text-secundario">
          <span className="font-semibold tabular-nums text-texto">{o.referencia}</span>
          <span aria-hidden="true">•</span>
          <span>{curto}</span>
          <span aria-hidden="true">•</span>
          <time dateTime={o.criadoEm} title={formatarDataHora(o.criadoEm)}>
            {haQuanto(o.criadoEm)}
          </time>
        </p>

        <h3 className="mt-1 font-semibold leading-snug">
          {/* O ::after estica a ligação por cima do cartão todo */}
          <Link
            to={`/ocorrencias/${o.id}`}
            className="after:absolute after:inset-0 after:rounded-cartao focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-principal"
          >
            {o.titulo}
          </Link>
        </h3>

        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-secundario">
          <IconeLocal className="h-4 w-4 shrink-0" />
          {textoLocal(o.local)}
          <span aria-hidden="true">·</span>
          {modo === 'gestor' ? o.autor?.nomeCompleto : o.horta?.nome}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SeloEstado estado={o.estado} />
          <SeloUrgencia urgencia={o.urgencia} />
        </div>

        {/* A resposta do Gestor, se já houver (RF078) */}
        {o.resposta && (
          <p className="mt-3 line-clamp-2 rounded-controle bg-fundo px-3 py-2 text-sm text-secundario">
            <span className="font-semibold text-texto">Resposta: </span>
            {o.resposta}
          </p>
        )}
      </div>

      <IconeSeta aria-hidden="true" className="mt-3 h-5 w-5 shrink-0 self-start text-secundario transition-transform group-hover:translate-x-0.5 group-hover:text-principal" />
    </li>
  );
}

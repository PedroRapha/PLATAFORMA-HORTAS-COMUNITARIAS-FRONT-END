// src/components/reservas/CartaoReserva.jsx
// Uma reserva numa lista. Serve às "Minhas reservas" e à lista do Gestor:
//   modo "minhas" → mostra a horta · modo "gestor" → mostra quem reservou
import { Link } from 'react-router-dom';
import IconeDaCategoria from '../espacos/IconeDaCategoria.jsx';
import { BotaoAcao } from '../espacos/CartaoZona.jsx';
import { IconeFechar } from '../espacos/IconesEspacos.jsx';
import SituacaoReserva from './SituacaoReserva.jsx';
import { IconeHorta, IconePessoa, IconeRelogio, IconeSeta } from './IconesReservas.jsx';
import { formatarPeriodo, duracaoTexto, tempoAte } from './formatosReserva.js';

// Quantos recursos se mostram no cartão; os restantes ficam em "+N"
const VISIVEIS = 3;

export default function CartaoReserva({ reserva, modo = 'minhas', aoCancelar }) {
  const podeCancelar = modo === 'gestor' ? reserva.podeCancelarComoGestor : reserva.podeCancelar;
  const terminada = ['DEVOLVIDA', 'CANCELADA', 'NAO_LEVANTADA'].includes(reserva.situacao);
  const resto = reserva.itens.length - VISIVEIS;

  return (
    <article
      aria-label={`Reserva ${reserva.referencia}`}
      className={`flex h-full flex-col rounded-cartao border border-contorno p-4 transition-shadow hover:shadow-md sm:p-5 ${terminada ? 'bg-fundo' : 'bg-superficie'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-apoio font-semibold tracking-wide text-secundario">{reserva.referencia}</p>
        <SituacaoReserva situacao={reserva.situacao} />
      </div>

      {/* O período em destaque: é o que se procura primeiro */}
      <h3 className={`mt-2 font-semibold leading-snug ${terminada ? 'text-secundario' : ''}`}>{formatarPeriodo(reserva.dataInicio, reserva.dataFim)}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-apoio text-secundario">
        <IconeRelogio className="h-3.5 w-3.5" />
        {duracaoTexto(reserva.dataInicio, reserva.dataFim)}
        {/* Nas agendadas, quanto falta (ajuda a não esquecer) */}
        {reserva.situacao === 'AGENDADA' && <span className="font-semibold text-principal">· começa {tempoAte(reserva.dataInicio)}</span>}
      </p>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-secundario">
        {modo === 'gestor' ? (
          <>
            <IconePessoa className="h-4 w-4" />
            <span className="truncate font-semibold text-texto">{reserva.utilizador?.nomeCompleto}</span>
          </>
        ) : (
          <>
            <IconeHorta className="h-4 w-4" />
            <span className="truncate">{reserva.horta?.nome}</span>
          </>
        )}
      </p>

      {/* Os recursos, em etiquetas: "2× Enxada" */}
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Recursos reservados">
        {reserva.itens.slice(0, VISIVEIS).map((item) => (
          <li key={item.idRecurso} className="inline-flex items-center gap-1.5 rounded-full border border-contorno bg-superficie py-0.5 pl-0.5 pr-2.5 text-apoio">
            <IconeDaCategoria categoria={item.categoria} tamanho="sm" />
            <strong className="font-semibold tabular-nums">{item.quantidade}×</strong> {item.nome}
          </li>
        ))}
        {resto > 0 && <li className="rounded-full bg-fundo px-2.5 py-1 text-apoio text-secundario">+{resto}</li>}
      </ul>

      {/* O motivo de um cancelamento (RF065), para quem foi cancelado perceber porquê */}
      {reserva.situacao === 'CANCELADA' && reserva.motivo && <p className="mt-3 text-sm text-secundario">Motivo: {reserva.motivo}</p>}

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-contorno pt-3">
          <Link to={`/reservas/${reserva.id}`} className="group inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-principal">
            Ver detalhe
            <IconeSeta className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
          {podeCancelar && <BotaoAcao Icone={IconeFechar} texto="Cancelar" perigo aoClicar={() => aoCancelar(reserva)} />}
        </div>
      </div>
    </article>
  );
}

// src/components/reservas/ReservaConcluida.jsx
// Passo 4: a reserva ficou registada. Mostra a referência e os próximos passos.
import { Link } from 'react-router-dom';
import { IconeVisto } from './IconesReservas.jsx';
import { formatarPeriodo, textoItem } from './formatosReserva.js';

export default function ReservaConcluida({ reserva, aoNovaReserva }) {
  return (
    <section className="cartao text-center" aria-labelledby="titulo-concluida">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sucesso-fundo text-sucesso">
        <IconeVisto className="h-8 w-8" />
      </span>
      <h2 id="titulo-concluida" className="titulo-seccao mt-4">
        Reserva {reserva.referencia} registada
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-secundario">
        As quantidades ficaram guardadas para si. Levante os recursos junto do Gestor da horta no início do período.
      </p>

      <div className="mx-auto mt-5 max-w-md rounded-controle bg-fundo p-4 text-left text-sm">
        <p className="font-semibold">{formatarPeriodo(reserva.dataInicio, reserva.dataFim)}</p>
        <p className="mt-1 text-secundario">{reserva.itens.map(textoItem).join(' · ')}</p>
      </div>

      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link to={`/reservas/${reserva.id}`} className="botao-principal">
          Ver reserva
        </Link>
        <Link to="/reservas" className="botao-secundario">
          Minhas reservas
        </Link>
        <button type="button" onClick={aoNovaReserva} className="botao-secundario">
          Nova reserva
        </button>
      </div>
    </section>
  );
}

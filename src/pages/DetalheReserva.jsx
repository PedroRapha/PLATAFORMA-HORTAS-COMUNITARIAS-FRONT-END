import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { obterReserva, cancelarMinhaReserva, cancelarReservaGestor } from '../services/reservas.service.js';
import IconeDaCategoria from '../components/espacos/IconeDaCategoria.jsx';
import SituacaoReserva from '../components/reservas/SituacaoReserva.jsx';
import ModalCancelarReserva from '../components/reservas/ModalCancelarReserva.jsx';
import { IconeVisto } from '../components/reservas/IconesReservas.jsx';
import { formatarDataHora, formatarPeriodo, duracaoTexto, tempoAte } from '../components/reservas/formatosReserva.js';

export default function DetalheReserva() {
  const { idReserva } = useParams();
  const { terminarSessao } = useAuth();
  const [reserva, setReserva] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [aCancelar, setACancelar] = useState(false);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    obterReserva(idReserva)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(status === 404 ? 'Esta reserva não existe ou não lhe pertence.' : corpo.mensagem ?? 'Não foi possível carregar a reserva.');
        setReserva(corpo.dados.reserva);
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'));
    return () => {
      ativo = false;
    };
  }, [idReserva, versao, terminarSessao]);

  // Quem está a ver: o dono (cancela sem motivo obrigatório) ou o Gestor (com motivo)
  const comoGestor = reserva && !reserva.podeCancelar && reserva.podeCancelarComoGestor;
  const podeCancelar = reserva && (reserva.podeCancelar || reserva.podeCancelarComoGestor);

  const cancelar = async (motivo) => {
    const { ok, status, corpo } = comoGestor
      ? await cancelarReservaGestor(reserva.horta.id, reserva.id, motivo)
      : await cancelarMinhaReserva(reserva.id, motivo);
    if (status === 401) return terminarSessao(), null;
    if (ok) {
      setACancelar(false);
      setSucesso(corpo.mensagem);
      setVersao((v) => v + 1);
      return null;
    }
    if (status === 409) setVersao((v) => v + 1);
    return corpo.mensagem ?? 'Não foi possível cancelar a reserva.';
  };

  return (
    <AppLayout caminhoAtual="Reservas / Detalhe">
      <Link to={comoGestor ? `/hortas/${reserva.horta.id}/reservas` : '/reservas'} className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
        ← {comoGestor ? 'Reservas da horta' : 'Minhas reservas'}
      </Link>

      {erro && (
        <div className="mt-4">
          <AlertaErro>{erro}</AlertaErro>
        </div>
      )}
      {sucesso && (
        <div className="mt-4">
          <AlertaSucesso>{sucesso}</AlertaSucesso>
        </div>
      )}

      {!reserva && !erro && <p role="status" className="mt-6 text-sm text-secundario">A carregar…</p>}

      {reserva && (
        <>
          <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="titulo-pagina">Reserva {reserva.referencia}</h1>
                <SituacaoReserva situacao={reserva.situacao} />
              </div>
              <p className="mt-1 text-sm text-secundario">
                {formatarPeriodo(reserva.dataInicio, reserva.dataFim)} · {duracaoTexto(reserva.dataInicio, reserva.dataFim)}
                {reserva.situacao === 'AGENDADA' && <strong className="font-semibold text-principal"> · começa {tempoAte(reserva.dataInicio)}</strong>}
              </p>
            </div>
            {podeCancelar && (
              <button type="button" onClick={() => setACancelar(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-controle border border-erro/30 px-4 text-sm font-semibold text-erro hover:bg-erro-fundo">
                Cancelar reserva
              </button>
            )}
          </header>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
            {/* ---------- Os recursos ---------- */}
            <section className="cartao" aria-labelledby="titulo-recursos">
              <h2 id="titulo-recursos" className="titulo-seccao">Recursos</h2>
              <ul className="mt-4 divide-y divide-contorno rounded-controle border border-contorno">
                {reserva.itens.map((item) => (
                  <li key={item.idRecurso} className="flex items-center gap-3 px-4 py-3">
                    <IconeDaCategoria categoria={item.categoria} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.nome}</p>
                      <p className="text-apoio text-secundario">{item.categoria?.nome}</p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block text-xl font-semibold tabular-nums">{item.quantidade}</span>
                      <span className="text-apoio text-secundario">{item.quantidade === 1 ? 'unidade' : 'unidades'}</span>
                    </p>
                  </li>
                ))}
              </ul>

              {reserva.situacao === 'CANCELADA' && reserva.motivo && (
                <p className="mt-4 rounded-controle bg-fundo px-3 py-2.5 text-sm">
                  <span className="font-semibold">Motivo do cancelamento:</span> {reserva.motivo}
                </p>
              )}
            </section>

            {/* ---------- Informação e linha do tempo ---------- */}
            <aside className="space-y-6">
              <section className="cartao">
                <h2 className="titulo-seccao">Informação</h2>
                <dl className="mt-3 space-y-3 text-sm">
                  <Dado rotulo="Horta" valor={reserva.horta?.nome} />
                  {comoGestor && (
                    <Dado
                      rotulo="Reservada por"
                      valor={
                        <>
                          {reserva.utilizador.nomeCompleto}
                          <a href={`mailto:${reserva.utilizador.email}`} className="block font-normal text-principal hover:underline">{reserva.utilizador.email}</a>
                          {reserva.utilizador.telefone && <a href={`tel:${reserva.utilizador.telefone}`} className="block font-normal text-principal hover:underline">{reserva.utilizador.telefone}</a>}
                        </>
                      }
                    />
                  )}
                  <Dado rotulo="Início" valor={formatarDataHora(reserva.dataInicio)} />
                  <Dado rotulo="Fim" valor={formatarDataHora(reserva.dataFim)} />
                  <Dado rotulo="Feita em" valor={formatarDataHora(reserva.criadoEm)} />
                </dl>
              </section>

              <section className="cartao" aria-labelledby="titulo-percurso">
                <h2 id="titulo-percurso" className="titulo-seccao">Percurso</h2>
                <LinhaDoTempo reserva={reserva} />
              </section>
            </aside>
          </div>

          <ModalCancelarReserva reserva={aCancelar ? reserva : null} comoGestor={comoGestor} aoFechar={() => setACancelar(false)} aoConfirmar={cancelar} />
        </>
      )}
    </AppLayout>
  );
}

function Dado({ rotulo, valor }) {
  return (
    <div>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-0.5 font-semibold">{valor}</dd>
    </div>
  );
}

// Os passos de uma reserva: Agendada → Levantada → Devolvida (ou Cancelada).
// O levantamento e a devolução (RF066, RF067) ainda não estão feitos; quando estiverem,
// as datas aparecem aqui sozinhas (dataLevantamento, dataDevolucao).
function LinhaDoTempo({ reserva }) {
  const cancelada = reserva.estado === 'CANCELADA';
  const etapas = [
    { texto: 'Reservada', data: reserva.criadoEm, feito: true },
    ...(cancelada
      ? [{ texto: 'Cancelada', feito: true, cancelada: true }]
      : [
          { texto: 'Levantada', data: reserva.dataLevantamento, feito: Boolean(reserva.dataLevantamento) },
          { texto: 'Devolvida', data: reserva.dataDevolucao, feito: Boolean(reserva.dataDevolucao) },
        ]),
  ];

  return (
    <ol className="mt-4">
      {etapas.map((etapa, i) => (
        <li key={etapa.texto} className="relative flex gap-3 pb-5 last:pb-0">
          {/* A linha vertical entre as etapas */}
          {i < etapas.length - 1 && <span aria-hidden="true" className={`absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-0.5 ${etapa.feito ? 'bg-principal' : 'bg-contorno'}`} />}
          <span
            aria-hidden="true"
            className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              etapa.cancelada ? 'bg-erro-fundo text-erro' : etapa.feito ? 'bg-principal text-sobre-principal' : 'border-2 border-contorno bg-superficie'
            }`}
          >
            {etapa.feito && !etapa.cancelada && <IconeVisto className="h-3.5 w-3.5" />}
            {etapa.cancelada && '✕'}
          </span>
          <div className="text-sm">
            <p className={`font-semibold ${etapa.feito ? '' : 'text-secundario'}`}>{etapa.texto}</p>
            <p className="text-apoio text-secundario">{etapa.data ? formatarDataHora(etapa.data) : etapa.feito ? '' : 'Ainda não'}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

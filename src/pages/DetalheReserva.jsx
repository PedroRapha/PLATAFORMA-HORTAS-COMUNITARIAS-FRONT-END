import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { obterReserva, cancelarMinhaReserva, cancelarReservaGestor, registarLevantamento, registarDevolucao } from '../services/reservas.service.js';
import IconeDaCategoria from '../components/zonasRecursos/IconeDaCategoria.jsx';
import SituacaoReserva from '../components/reservas/SituacaoReserva.jsx';
import ModalCancelarReserva from '../components/reservas/ModalCancelarReserva.jsx';
import ModalRegistoReserva, { lerRespostaRegisto } from '../components/reservas/ModalRegistoReserva.jsx'; // NOVO
import { AtrasoEPontos } from '../components/reservas/CartaoReserva.jsx'; // NOVO
import { IconeEntrega, IconeRecolha, IconeVisto } from '../components/reservas/IconesReservas.jsx';
import { CONSERVACAO, formatarDataHora, formatarPeriodo, duracaoTexto, tempoAte, textoMinutos } from '../components/reservas/formatosReserva.js';

export default function DetalheReserva() {
  const { idReserva } = useParams();
  const { terminarSessao } = useAuth();
  const [reserva, setReserva] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [aCancelar, setACancelar] = useState(false);
  const [registo, setRegisto] = useState(null); // NOVO: 'levantamento' | 'devolucao' | null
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

  // Quem está a ver: o dono (cancela sem motivo obrigatório) ou o Gestor (com motivo).
  // NOVO: vem da API ("vistaDoGestor"), porque numa levantada já não há o podeCancelarComoGestor para o adivinhar
  const comoGestor = Boolean(reserva?.vistaDoGestor) && !reserva.podeCancelar;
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

  // NOVO: o levantamento e a devolução (iguais aos da lista do Gestor)
  const registar = async (dados) => {
    const enviar = registo === 'levantamento' ? registarLevantamento : registarDevolucao;
    const resposta = await enviar(reserva.horta.id, reserva.id, dados);
    if (resposta.status === 401) return terminarSessao(), { ok: false };
    if (resposta.ok || resposta.status === 409) setVersao((v) => v + 1);
    return lerRespostaRegisto(resposta);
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
            <div className="flex shrink-0 flex-wrap gap-2">
              {podeCancelar && (
                <button type="button" onClick={() => setACancelar(true)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-controle border border-erro/30 px-4 text-sm font-semibold text-erro hover:bg-erro-fundo">
                  Cancelar reserva
                </button>
              )}
              {/* NOVO: a ação do Gestor neste momento */}
              {reserva.podeRegistarLevantamento && (
                <button type="button" onClick={() => setRegisto('levantamento')} className="botao-principal inline-flex items-center justify-center gap-2">
                  <IconeEntrega className="h-4 w-4" />
                  Registar levantamento
                </button>
              )}
              {reserva.podeRegistarDevolucao && (
                <button type="button" onClick={() => setRegisto('devolucao')} className="botao-principal inline-flex items-center justify-center gap-2">
                  <IconeRecolha className="h-4 w-4" />
                  Registar devolução
                </button>
              )}
            </div>
          </header>

          {/* NOVO: o atraso e os pontos, logo à vista */}
          <AtrasoEPontos reserva={reserva} className="mt-4 max-w-2xl text-sm" />

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
            {/* ---------- Os recursos ---------- */}
            <section className="cartao" aria-labelledby="titulo-recursos">
              <h2 id="titulo-recursos" className="titulo-seccao">Recursos</h2>
              <ul className="mt-4 divide-y divide-contorno rounded-controle border border-contorno">
                {reserva.itens.map((item) => (
                  <li key={item.idRecurso} className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <IconeDaCategoria categoria={item.categoria} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{item.nome}</p>
                        <p className="text-apoio text-secundario">{item.categoria?.nome}</p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="block text-xl font-semibold tabular-nums">{item.quantidade}</span>
                        <span className="text-apoio text-secundario">{item.quantidade === 1 ? 'reservada' : 'reservadas'}</span>
                      </p>
                    </div>
                    {/* NOVO: o que se registou à saída e à entrada (RF068) */}
                    {item.quantidadeLevantada != null && (
                      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                        <Registo
                          rotulo="Levantamento"
                          quantidade={item.quantidadeLevantada}
                          estado={item.estadoLevantamento}
                          observacoes={item.observacoesLevantamento}
                        />
                        <Registo
                          rotulo="Devolução"
                          quantidade={item.quantidadeDevolvida}
                          estado={item.estadoDevolucao}
                          observacoes={item.observacoesDevolucao}
                          esperado={item.quantidadeLevantada}
                          pendente={reserva.estado === 'LEVANTADA'}
                        />
                      </dl>
                    )}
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
                  {/* NOVO: o saldo de quem reservou (só o Gestor o recebe) */}
                  {comoGestor && reserva.utilizador.saldo != null && <Dado rotulo="Saldo de pontos" valor={`${reserva.utilizador.saldo} / 100`} />}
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
          {/* NOVO */}
          <ModalRegistoReserva
            modo={registo}
            reserva={registo ? reserva : null}
            aoFechar={() => setRegisto(null)}
            aoConfirmar={registar}
            aoConcluir={(mensagem) => {
              setRegisto(null);
              setSucesso(mensagem);
            }}
          />
        </>
      )}
    </AppLayout>
  );
}

// NOVO: "Levantamento · 2 · Bom" com as observações por baixo
function Registo({ rotulo, quantidade, estado, observacoes, esperado, pendente }) {
  const emFalta = esperado != null && quantidade != null && quantidade < esperado;
  return (
    <div className="rounded-controle bg-fundo px-3 py-2">
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-0.5 text-sm">
        {quantidade == null ? (
          <span className="text-secundario">{pendente ? 'Por devolver' : '—'}</span>
        ) : (
          <span className="flex flex-wrap items-center gap-2">
            <strong className={`font-semibold tabular-nums ${emFalta ? 'text-erro' : ''}`}>
              {quantidade} {quantidade === 1 ? 'unidade' : 'unidades'}
              {emFalta && ` (faltam ${esperado - quantidade})`}
            </strong>
            {estado && <span className={`rounded-full px-2 py-0.5 text-apoio font-semibold ${CONSERVACAO[estado].classes}`}>{CONSERVACAO[estado].texto}</span>}
          </span>
        )}
        {observacoes && <span className="mt-1 block text-apoio text-secundario">«{observacoes}»</span>}
      </dd>
    </div>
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

// Os passos de uma reserva: Reservada → Levantada → Devolvida (ou Cancelada / Não levantada).
// NOVO: a não levantada (no fim do período) e o atraso da devolução
function LinhaDoTempo({ reserva }) {
  const naoLevantada = reserva.situacao === 'NAO_LEVANTADA';
  const cancelada = reserva.estado === 'CANCELADA' && !naoLevantada;
  const atrasoDevolucao = reserva.situacao === 'DEVOLVIDA' && reserva.atrasoMinutos > 0;
  const etapas = [
    { texto: 'Reservada', data: reserva.criadoEm, feito: true },
    ...(cancelada
      ? [{ texto: 'Cancelada', feito: true, cancelada: true }]
      : naoLevantada
        ? [{ texto: 'Não levantada', data: reserva.dataFim, feito: true, cancelada: true }]
        : [
            { texto: 'Levantada', data: reserva.dataLevantamento, feito: Boolean(reserva.dataLevantamento) },
            {
              texto: 'Devolvida',
              data: reserva.dataDevolucao,
              feito: Boolean(reserva.dataDevolucao),
              nota: atrasoDevolucao ? `com ${textoMinutos(reserva.atrasoMinutos)} de atraso` : reserva.situacao === 'EM_ATRASO' ? 'Em atraso' : '',
            },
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
            {etapa.nota && <p className="text-apoio font-semibold text-erro">{etapa.nota}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

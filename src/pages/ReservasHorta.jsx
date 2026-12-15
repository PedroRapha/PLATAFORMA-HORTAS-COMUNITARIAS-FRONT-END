import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import { listarReservasHorta, cancelarReservaGestor, registarLevantamento, registarDevolucao } from '../services/reservas.service.js';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import { Pesquisa, EstadoVazio, GrelhaEsqueleto } from '../components/zonasRecursos/FiltrosEspacos.jsx';
import { IconeArquivar } from '../components/zonasRecursos/IconesEspacos.jsx';
// O filtro "De – Até" com o calendário, o mesmo das candidaturas
import FiltroPeriodo from '../components/candidaturas/FiltroPeriodo.jsx';
import CartaoReserva from '../components/reservas/CartaoReserva.jsx';
import ModalCancelarReserva from '../components/reservas/ModalCancelarReserva.jsx';
import ModalRegistoReserva, { lerRespostaRegisto } from '../components/reservas/ModalRegistoReserva.jsx'; // NOVO
import { IconeReserva } from '../components/reservas/IconesReservas.jsx';

const GRELHA = 'grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3';
const ESTADOS = { atuais: 'ATUAIS', historico: 'HISTORICO', todas: 'TODAS' };

export default function ReservasHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();

  const filtros = {
    estado: ESTADOS[parametros.get('estado')] ?? 'ATUAIS',
    pesquisa: parametros.get('pesquisa') ?? '',
    de: parametros.get('de') ?? '',
    ate: parametros.get('ate') ?? '',
    ordenar: parametros.get('ordenar') ?? 'proximas',
  };
  const chave = JSON.stringify(filtros);

  const [nomeHorta, setNomeHorta] = useState('');
  const [reservas, setReservas] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [errosFiltros, setErrosFiltros] = useState({});
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [versao, setVersao] = useState(0);
  const [aCancelar, setACancelar] = useState(null);
  const [registo, setRegisto] = useState(null); // NOVO: { modo: 'levantamento' | 'devolucao', reserva }

  // Vazio ou null tira o parâmetro do endereço
  const mudarFiltros = (alteracoes) => {
    const novos = new URLSearchParams(parametros);
    for (const [nome, valor] of Object.entries(alteracoes)) {
      if (valor === null || valor === '') novos.delete(nome);
      else novos.set(nome, valor);
    }
    setParametros(novos, { replace: true });
  };

  useEffect(() => {
    let ativo = true;
    obterHorta(idHorta)
      .then(({ ok, corpo }) => ativo && ok && setNomeHorta(corpo.dados.horta.nome))
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [idHorta]);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarReservasHorta(idHorta, JSON.parse(chave))
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) {
          setErrosFiltros(Object.fromEntries(Object.entries(corpo.erros ?? {}).map(([c, l]) => [c, l])));
          if (!corpo.erros) setErro(status === 403 ? 'Não tem permissão para consultar as reservas desta horta.' : corpo.mensagem ?? 'Não foi possível carregar as reservas.');
          return;
        }
        setReservas(corpo.dados.reservas);
        setContagem(corpo.dados.contagem);
        setErrosFiltros({});
        setErro('');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));
    return () => {
      ativo = false;
    };
  }, [idHorta, chave, versao, terminarSessao]);

  useEffect(() => {
    if (!sucesso) return;
    const t = setTimeout(() => setSucesso(''), 6000);
    return () => clearTimeout(t);
  }, [sucesso]);

  const cancelar = async (motivo) => {
    const { ok, status, corpo } = await cancelarReservaGestor(idHorta, aCancelar.id, motivo);
    if (status === 401) return terminarSessao(), null;
    if (ok) {
      setACancelar(null);
      setSucesso(corpo.mensagem);
      setVersao((v) => v + 1);
      return null;
    }
    if (status === 409) setVersao((v) => v + 1);
    return corpo.erros?.motivo?.[0] ?? corpo.mensagem ?? 'Não foi possível cancelar a reserva.';
  };

  // NOVO: envia o levantamento ou a devolução (o modal trata dos erros e do resumo)
  const registar = async (dados) => {
    const enviar = registo.modo === 'levantamento' ? registarLevantamento : registarDevolucao;
    const resposta = await enviar(idHorta, registo.reserva.id, dados);
    if (resposta.status === 401) return terminarSessao(), { ok: false };
    // Correu bem, ou a reserva mudou entretanto (409/404, ex.: a pessoa cancelou): a lista atualiza-se.
    // (Atualiza já, e não só no "Concluir": quem fechar o resumo com o ✕ também vê a lista certa.)
    if (resposta.ok || resposta.status === 409 || resposta.status === 404) setVersao((v) => v + 1);
    return lerRespostaRegisto(resposta);
  };

  const concluirRegisto = (mensagem) => {
    setRegisto(null);
    setSucesso(mensagem);
  };

  const comFiltros = filtros.pesquisa || filtros.de || filtros.ate;
  const total = contagem ? contagem.ATUAIS + contagem.HISTORICO : undefined;

  return (
    <AppLayout caminhoAtual="Reservas">
      <Link to={`/hortas/${idHorta}/talhoes`} className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
        ← {nomeHorta || 'Horta'}
      </Link>

      <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
        <p className="text-apoio font-semibold uppercase tracking-wider text-principal">{nomeHorta || ' '}</p>
        <h1 className="titulo-pagina mt-1">Reservas</h1>
        <p className="mt-1 max-w-2xl text-sm text-secundario">
          Quem reservou que recursos, e quando. Registe o levantamento e a devolução, e cancele as que não puderem ser cumpridas.
        </p>
      </header>

      <div className="mt-6 space-y-3 empty:hidden">
        {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
        {erro && <AlertaErro>{erro}</AlertaErro>}
      </div>

      <section className="cartao mt-6" aria-label="Reservas da horta">
        <SeparadoresParticipantes
          separadores={[
            { valor: 'ATUAIS', texto: 'Atuais', Icone: IconeReserva, total: contagem?.ATUAIS },
            { valor: 'HISTORICO', texto: 'Histórico', Icone: IconeArquivar, total: contagem?.HISTORICO },
            { valor: 'TODAS', texto: 'Todas', Icone: IconeReserva, total },
          ]}
          atual={filtros.estado}
          aoMudar={(v) => mudarFiltros({ estado: v === 'ATUAIS' ? null : v.toLowerCase() })}
          idPainel="painel-reservas-horta"
        />

        {/* Filtros: pesquisa por pessoa, período e ordem */}
        <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_18rem_auto] lg:items-end">
          <div>
            <span className="mb-1.5 block text-sm">Quem reservou</span>
            <Pesquisa id="pesquisa-reservas" valor={filtros.pesquisa} aoMudar={(v) => mudarFiltros({ pesquisa: v })} placeholder="Nome ou email" />
          </div>
          <FiltroPeriodo de={filtros.de} ate={filtros.ate} aoMudar={(de, ate) => mudarFiltros({ de, ate })} nomePeriodo="reserva" erros={errosFiltros} />
          <div>
            <label htmlFor="ordenar-reservas" className="mb-1.5 block text-sm">Ordenar</label>
            <select
              id="ordenar-reservas"
              value={filtros.ordenar}
              onChange={(e) => mudarFiltros({ ordenar: e.target.value === 'proximas' ? null : e.target.value })}
              className="min-h-11 w-full rounded-controle border border-contorno bg-superficie px-3 text-sm focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            >
              <option value="proximas">Mais próximas primeiro</option>
              <option value="recentes">Feitas mais recentemente</option>
            </select>
          </div>
        </div>

        <div id="painel-reservas-horta" role="tabpanel" aria-labelledby={`separador-${filtros.estado}`} aria-busy={aCarregar} className="mt-5">
          <p className="sr-only" aria-live="polite">{aCarregar ? 'A carregar reservas' : `${reservas.length} reservas`}</p>

          {aCarregar && reservas.length === 0 ? (
            <GrelhaEsqueleto classeGrelha={GRELHA} />
          ) : reservas.length === 0 ? (
            <EstadoVazio
              Icone={IconeReserva}
              titulo={comFiltros ? 'Nenhuma reserva corresponde aos filtros' : filtros.estado === 'ATUAIS' ? 'Não há reservas agendadas' : 'Ainda não há reservas'}
              texto={comFiltros ? 'Experimente outra pesquisa ou outro período.' : 'Quando os participantes reservarem recursos, as reservas aparecem aqui.'}
              acao={
                comFiltros && (
                  <button type="button" onClick={() => mudarFiltros({ pesquisa: null, de: null, ate: null })} className="botao-secundario">
                    Limpar filtros
                  </button>
                )
              }
            />
          ) : (
            <ul className={`${GRELHA} transition-opacity ${aCarregar ? 'opacity-50' : ''}`}>
              {reservas.map((reserva) => (
                <li key={reserva.id}>
                  <CartaoReserva
                    reserva={reserva}
                    modo="gestor"
                    aoCancelar={setACancelar}
                    aoLevantar={(r) => setRegisto({ modo: 'levantamento', reserva: r })}
                    aoDevolver={(r) => setRegisto({ modo: 'devolucao', reserva: r })}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ModalCancelarReserva reserva={aCancelar} comoGestor aoFechar={() => setACancelar(null)} aoConfirmar={cancelar} />

      <ModalRegistoReserva
        modo={registo?.modo}
        reserva={registo?.reserva ?? null}
        aoFechar={() => setRegisto(null)}
        aoConfirmar={registar}
        aoConcluir={concluirRegisto}
      />
    </AppLayout>
  );
}

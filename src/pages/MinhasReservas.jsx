import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import { listarMinhasReservas, cancelarMinhaReserva } from '../services/reservas.service.js';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import { EstadoVazio, GrelhaEsqueleto } from '../components/zonasRecursos/FiltrosEspacos.jsx';
import { IconeMais, IconeArquivar } from '../components/zonasRecursos/IconesEspacos.jsx';
import CartaoReserva from '../components/reservas/CartaoReserva.jsx';
import ModalCancelarReserva from '../components/reservas/ModalCancelarReserva.jsx';
import { IconeReserva } from '../components/reservas/IconesReservas.jsx';
import CartaoSaldo from '../components/reservas/CartaoSaldo.jsx'; // NOVO

const GRELHA = 'grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3';

export default function MinhasReservas() {
  const { terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();
  const [parametros, setParametros] = useSearchParams();

  // O separador fica no endereço: ?estado=historico
  const estado = parametros.get('estado') === 'historico' ? 'HISTORICO' : 'ATUAIS';

  const [reservas, setReservas] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [pontos, setPontos] = useState(null); // NOVO: { saldo, previsaoReposicao, temAtrasos? }
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [versao, setVersao] = useState(0);
  const [aCancelar, setACancelar] = useState(null);

  // Para o botão "Nova reserva": a horta do perfil escolhido (UT ou Colaborador)
  const idHorta = perfilAtual?.horta?.id;

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarMinhasReservas(estado)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar as suas reservas.');
        setReservas(corpo.dados.reservas);
        setContagem(corpo.dados.contagem);
        setPontos(corpo.dados.pontos ?? null); // NOVO
        setErro('');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));
    return () => {
      ativo = false;
    };
  }, [estado, versao, terminarSessao]);

  // A mensagem de sucesso desaparece sozinha
  useEffect(() => {
    if (!sucesso) return;
    const t = setTimeout(() => setSucesso(''), 6000);
    return () => clearTimeout(t);
  }, [sucesso]);

  // Devolve null se correu bem, ou o texto do erro (para o modal)
  const cancelar = async (motivo) => {
    const { ok, status, corpo } = await cancelarMinhaReserva(aCancelar.id, motivo);
    if (status === 401) return terminarSessao(), null;
    if (ok) {
      setACancelar(null);
      setSucesso(corpo.mensagem);
      setVersao((v) => v + 1);
      return null;
    }
    if (status === 409) setVersao((v) => v + 1); // a lista estava desatualizada
    return corpo.mensagem ?? 'Não foi possível cancelar a reserva.';
  };

  const botaoNova = idHorta && (
    <Link to={`/hortas/${idHorta}/reservas/nova`} className="botao-principal inline-flex shrink-0 items-center justify-center gap-2">
      <IconeMais className="h-4 w-4" />
      Nova reserva
    </Link>
  );

  return (
    <AppLayout caminhoAtual="Minhas reservas">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina">Minhas reservas</h1>
          <p className="mt-1 text-sm text-secundario">Acompanhe os recursos que reservou, o que levantou e devolveu, e cancele as que já não precisa.</p>
        </div>
        {botaoNova}
      </header>

      <div className="mt-6 space-y-3 empty:hidden">
        {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
        {erro && <AlertaErro>{erro}</AlertaErro>}
      </div>

      {/* NOVO: o saldo de pontos */}
      <div className="mt-6">
        <CartaoSaldo pontos={pontos} />
      </div>

      <section className="cartao mt-6" aria-label="As minhas reservas">
        <SeparadoresParticipantes
          separadores={[
            { valor: 'ATUAIS', texto: 'Atuais', Icone: IconeReserva, total: contagem?.ATUAIS },
            { valor: 'HISTORICO', texto: 'Histórico', Icone: IconeArquivar, total: contagem?.HISTORICO },
          ]}
          atual={estado}
          aoMudar={(v) => setParametros(v === 'HISTORICO' ? { estado: 'historico' } : {}, { replace: true })}
          idPainel="painel-minhas-reservas"
        />

        <div id="painel-minhas-reservas" role="tabpanel" aria-labelledby={`separador-${estado}`} aria-busy={aCarregar} className="mt-5">
          {aCarregar && reservas.length === 0 ? (
            <GrelhaEsqueleto classeGrelha={GRELHA} />
          ) : reservas.length === 0 ? (
            <EstadoVazio
              Icone={IconeReserva}
              titulo={estado === 'ATUAIS' ? 'Não tem reservas agendadas' : 'Ainda não há histórico'}
              texto={
                estado === 'ATUAIS'
                  ? 'Reserve ferramentas e equipamentos da horta para o dia e a hora em que precisa deles.'
                  : 'As reservas devolvidas, canceladas ou que terminaram aparecem aqui.'
              }
              acao={estado === 'ATUAIS' && botaoNova}
            />
          ) : (
            <ul className={`${GRELHA} transition-opacity ${aCarregar ? 'opacity-50' : ''}`}>
              {reservas.map((reserva) => (
                <li key={reserva.id}>
                  <CartaoReserva reserva={reserva} aoCancelar={setACancelar} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ModalCancelarReserva reserva={aCancelar} aoFechar={() => setACancelar(null)} aoConfirmar={cancelar} />
    </AppLayout>
  );
}

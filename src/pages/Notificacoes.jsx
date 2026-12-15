import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import { EstadoVazio } from '../components/zonasRecursos/FiltrosEspacos.jsx';
import { IconeVisto } from '../components/reservas/IconesReservas.jsx';
import LinhaNotificacao from '../components/notificacoes/LinhaNotificacao.jsx';
import { IconeEnvelope, IconeEnvelopeAberto, IconeSino } from '../components/notificacoes/IconesNotificacoes.jsx';
import { agruparPorDia } from '../components/notificacoes/formatosNotificacao.js';
import {
  listarNotificacoes,
  marcarNotificacao,
  marcarTodasLidas,
  avisarSino,
} from '../services/notificacoes.service.js';

// O separador fica no endereço (?estado=nao-lidas), para o "voltar" do browser funcionar
const ESTADOS = { 'nao-lidas': 'NAO_LIDAS', todas: 'TODAS', lidas: 'LIDAS' };
const NO_ENDERECO = { NAO_LIDAS: 'nao-lidas', TODAS: 'todas', LIDAS: 'lidas' };

const VAZIOS = {
  NAO_LIDAS: { Icone: IconeVisto, titulo: 'Está tudo lido', texto: 'Quando houver novidades sobre as suas reservas, candidaturas ou talhões, aparecem aqui.' },
  TODAS: { Icone: IconeSino, titulo: 'Ainda não tem notificações', texto: 'Os avisos sobre as suas reservas, candidaturas e talhões vão aparecer aqui.' },
  LIDAS: { Icone: IconeEnvelopeAberto, titulo: 'Nenhuma notificação lida', texto: 'As notificações que marcar como lidas ficam aqui.' },
};

export default function Notificacoes() {
  const { terminarSessao } = useAuth();
  const navegar = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const estado = ESTADOS[parametros.get('estado')] ?? 'TODAS';

  const [notificacoes, setNotificacoes] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [paginacao, setPaginacao] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [ocupadas, setOcupadas] = useState(() => new Set()); // as que estão a ser marcadas agora
  const [aMarcarTodas, setAMarcarTodas] = useState(false);
  const [versao, setVersao] = useState(0);

  // Ao mudar de separador, volta à primeira página
  useEffect(() => setPagina(1), [estado]);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarNotificacoes(estado, pagina)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar as notificações.');
        // Página 1: substitui · "Ver mais antigas": junta às que já estão
        setNotificacoes((atuais) => (pagina === 1 ? corpo.dados.notificacoes : [...atuais, ...corpo.dados.notificacoes]));
        setContagem(corpo.dados.contagem);
        setPaginacao(corpo.dados.paginacao);
        avisarSino(corpo.dados.contagem.NAO_LIDAS);
        setErro('');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));
    return () => {
      ativo = false;
    };
  }, [estado, pagina, versao, terminarSessao]);

  const mudarSeparador = (valor) => {
    setSucesso('');
    setParametros({ estado: NO_ENDERECO[valor] }, { replace: true });
  };

  // Troca uma notificação na lista (sem a tirar: numa lista de "Não lidas", a que se lê fica até recarregar,
  // para as outras não "saltarem" debaixo do rato)
  const substituir = (nova) => setNotificacoes((atuais) => atuais.map((n) => (n.id === nova.id ? nova : n)));

  // Marca como lida ou não lida. Muda logo no ecrã e, se o servidor recusar, volta atrás.
  const marcar = async (notificacao, lida) => {
    const antes = notificacao;
    substituir({ ...notificacao, lidaEm: lida ? new Date().toISOString() : null });
    setContagem((c) => c && { ...c, NAO_LIDAS: c.NAO_LIDAS + (lida ? -1 : 1), LIDAS: c.LIDAS + (lida ? 1 : -1) });
    setOcupadas((s) => new Set(s).add(notificacao.id));
    try {
      const { ok, status, corpo } = await marcarNotificacao(notificacao.id, lida);
      if (status === 401) return terminarSessao();
      if (!ok) throw new Error(corpo.mensagem);
      substituir(corpo.dados.notificacao);
      setContagem((c) => c && { ...c, NAO_LIDAS: corpo.dados.naoLidas, LIDAS: c.TODAS - corpo.dados.naoLidas });
      avisarSino(corpo.dados.naoLidas);
      return true;
    } catch (e) {
      substituir(antes);
      setVersao((v) => v + 1); // volta a pedir a lista, para a contagem ficar certa
      setErro(e.message || 'Não foi possível atualizar a notificação.');
      return false;
    } finally {
      setOcupadas((s) => {
        const nova = new Set(s);
        nova.delete(notificacao.id);
        return nova;
      });
    }
  };

  // "Ver": marca como lida (sem esperar, se já estiver) e vai para a página da notificação
  const abrir = async (notificacao) => {
    if (!notificacao.lidaEm) await marcar(notificacao, true);
    navegar(notificacao.linkDestino);
  };

  const marcarTodas = async () => {
    setAMarcarTodas(true);
    setSucesso('');
    try {
      const { ok, status, corpo } = await marcarTodasLidas();
      if (status === 401) return terminarSessao();
      if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível marcar as notificações.');
      setSucesso(corpo.mensagem);
      avisarSino(0);
      setPagina(1);
      setVersao((v) => v + 1);
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAMarcarTodas(false);
    }
  };

  const grupos = agruparPorDia(notificacoes);
  const haMais = paginacao && paginacao.pagina < paginacao.totalPaginas;
  const primeiraCarga = aCarregar && pagina === 1;
  const vazio = VAZIOS[estado];

  return (
    <AppLayout caminhoAtual="Notificações">
      <header className="flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina">Notificações</h1>
          <p className="mt-1 text-sm text-secundario">
            {contagem?.NAO_LIDAS > 0
              ? `Tem ${contagem.NAO_LIDAS} ${contagem.NAO_LIDAS === 1 ? 'notificação por ler' : 'notificações por ler'}.`
              : 'Os avisos sobre as suas reservas, candidaturas e talhões.'}
          </p>
        </div>
        {contagem?.NAO_LIDAS > 0 && (
          <button type="button" onClick={marcarTodas} disabled={aMarcarTodas} className="botao-secundario inline-flex items-center justify-center gap-2">
            <IconeVisto className="h-4 w-4" />
            {aMarcarTodas ? 'A marcar…' : 'Marcar todas como lidas'}
          </button>
        )}
      </header>

      <div className="mt-4 max-w-3xl space-y-3" aria-live="polite">
        {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
        {erro && <AlertaErro>{erro}</AlertaErro> }
      </div>

      {/* Largura limitada: linhas de texto muito compridas cansam a leitura */}
      <section className="mt-6 max-w-3xl" aria-label="Notificações">
        <SeparadoresParticipantes
          rotulo="Estado das notificações"
          separadores={[
            { valor: 'NAO_LIDAS', texto: 'Não lidas', Icone: IconeEnvelope, total: contagem?.NAO_LIDAS },
            { valor: 'TODAS', texto: 'Todas', Icone: IconeSino, total: contagem?.TODAS },
            { valor: 'LIDAS', texto: 'Lidas', Icone: IconeEnvelopeAberto, total: contagem?.LIDAS },
          ]}
          atual={estado}
          aoMudar={mudarSeparador}
          idPainel="painel-notificacoes"
        />

        <div id="painel-notificacoes" role="tabpanel" aria-labelledby={`separador-${estado}`} aria-busy={aCarregar} className="pt-5">
          {primeiraCarga ? (
            <Esqueleto />
          ) : notificacoes.length === 0 ? (
            <EstadoVazio Icone={vazio.Icone} titulo={vazio.titulo} texto={vazio.texto} />
          ) : (
            <div className="space-y-7">
              {grupos.map((grupo) => (
                <section key={grupo.chave} aria-labelledby={`dia-${grupo.chave}`}>
                  {/* O dia: texto pequeno, uma linha até ao fim e quantas há nesse dia */}
                  <h2 id={`dia-${grupo.chave}`} className="mb-3 flex items-center gap-3 text-apoio font-semibold text-secundario">
                    <span className="first-letter:uppercase">{grupo.titulo}</span>
                    <span aria-hidden="true" className="h-px flex-1 bg-contorno" />
                    <span className="font-normal tabular-nums">
                      {grupo.notificacoes.length} {grupo.notificacoes.length === 1 ? 'notificação' : 'notificações'}
                    </span>
                  </h2>
                  <ul className="space-y-2.5">
                    {grupo.notificacoes.map((n) => (
                      <LinhaNotificacao
                        key={n.id}
                        notificacao={n}
                        ocupada={ocupadas.has(n.id)}
                        aoAbrir={abrir}
                        aoAlternar={(x) => marcar(x, !x.lidaEm)}
                      />
                    ))}
                  </ul>
                </section>
              ))}

              <div className="flex flex-col items-center gap-3 pt-1 text-apoio text-secundario">
                {haMais && (
                  <button type="button" onClick={() => setPagina((p) => p + 1)} disabled={aCarregar} className="botao-secundario">
                    {aCarregar ? 'A carregar…' : 'Ver mais antigas'}
                  </button>
                )}
                <span>
                  {haMais ? `A mostrar ${notificacoes.length} de ${paginacao?.total}` : 'Não há mais notificações.'}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}

// Cartões "fantasma" enquanto carrega
function Esqueleto() {
  return (
    <ul aria-hidden="true" className="space-y-2.5">
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="flex animate-pulse gap-4 rounded-cartao border border-contorno bg-superficie p-5 motion-reduce:animate-none">
          <span className="h-11 w-11 shrink-0 rounded-controle bg-suave" />
          <span className="flex-1 space-y-2.5">
            <span className="block h-3 w-28 rounded bg-suave" />
            <span className="block h-4 w-2/5 rounded bg-suave" />
            <span className="block h-3 w-4/5 rounded bg-suave" />
          </span>
        </li>
      ))}
    </ul>
  );
}

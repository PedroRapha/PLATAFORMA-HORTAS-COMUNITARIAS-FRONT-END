import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ModalConfirmar from '../components/zonasRecursos/ModalConfirmar.jsx';
import { IconeEditar, IconeLixo } from '../components/zonasRecursos/IconesEspacos.jsx';
import { IconeVisto, IconeVoltar } from '../components/reservas/IconesReservas.jsx';
import { SeloEstado, SeloUrgencia } from '../components/ocorrencias/SelosOcorrencia.jsx';
import PainelTratamento from '../components/ocorrencias/PainelTratamento.jsx';
import { ESTADOS, TIPOS, formatarDataHora, textoLocal } from '../components/ocorrencias/formatosOcorrencia.js';
import { obterOcorrencia, removerOcorrencia, tratarOcorrencia } from '../services/ocorrencias.service.js';

export default function DetalheOcorrencia() {
  const { idOcorrencia } = useParams();
  const { terminarSessao } = useAuth();
  const navegar = useNavigate();
  const { state } = useLocation();

  const [ocorrencia, setOcorrencia] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(state?.sucesso ?? ''); // a mensagem de quem acabou de comunicar/editar
  const [aRemover, setARemover] = useState(null);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    obterOcorrencia(idOcorrencia)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar a ocorrência.');
        setOcorrencia(corpo.dados.ocorrencia);
        setErro('');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'));
    return () => {
      ativo = false;
    };
  }, [idOcorrencia, versao, terminarSessao]);

  // O Gestor guarda o tratamento
  const guardarTratamento = async (dados) => {
    const { ok, status, corpo } = await tratarOcorrencia(ocorrencia.idHorta, ocorrencia.id, dados);
    if (status === 401) return terminarSessao(), null;
    if (!ok) return corpo;
    setOcorrencia(corpo.dados.ocorrencia);
    setSucesso(corpo.mensagem);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return null;
  };

  const pedirRemocao = () =>
    setARemover({
      titulo: `Remover ${ocorrencia.referencia}?`,
      descricao: ocorrencia.titulo,
      consequencias: ['A ocorrência é apagada e o Gestor deixa de a ver.', 'Não é possível desfazer.'],
      textoBotao: 'Remover ocorrência',
      perigo: true,
      Icone: IconeLixo,
      tom: 'erro',
      executar: async () => {
        const { ok, status, corpo } = await removerOcorrencia(ocorrencia.id);
        if (status === 401) return terminarSessao(), null;
        if (!ok) {
          setVersao((v) => v + 1); // pode ter mudado de estado entretanto
          return corpo.mensagem ?? 'Não foi possível remover.';
        }
        navegar('/ocorrencias', { state: { sucesso: corpo.mensagem } });
        return null;
      },
    });

  // O painel do tratamento só aparece a quem gere a horta (e se não foi encaminhada)
  const comoGestor = Boolean(ocorrencia?.podeTratar);
  const voltar = ocorrencia?.podeTratar
    ? { para: `/hortas/${ocorrencia.idHorta}/ocorrencias`, texto: 'Ocorrências da horta' }
    : { para: '/ocorrencias', texto: 'Minhas ocorrências' };

  return (
    <AppLayout caminhoAtual="Ocorrências / Detalhe">
      <div className="mx-auto max-w-5xl">
        <Link to={voltar.para} className="inline-flex items-center gap-1.5 text-sm font-semibold text-principal hover:underline">
          <IconeVoltar className="h-4 w-4" />
          {voltar.texto}
        </Link>

        <div className="mt-4 space-y-3" aria-live="polite">
          {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
          {erro && <AlertaErro>{erro}</AlertaErro>}
        </div>

        {!ocorrencia ? (
          !erro && <div className="mt-6 h-80 animate-pulse rounded-cartao bg-suave motion-reduce:animate-none" aria-label="A carregar" />
        ) : (
          <>
            <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-principal">
                  {ocorrencia.referencia} · {TIPOS[ocorrencia.tipo]?.texto ?? ocorrencia.tipo}
                </p>
                <h1 className="titulo-pagina mt-1">{ocorrencia.titulo}</h1>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SeloEstado estado={ocorrencia.estado} />
                  <SeloUrgencia urgencia={ocorrencia.urgencia} />
                </div>
              </div>

              {/* O autor, enquanto "Aberta" */}
              {ocorrencia.podeEditar && (
                <div className="flex shrink-0 gap-2">
                  <Link to={`/ocorrencias/${ocorrencia.id}/editar`} className="botao-secundario inline-flex items-center gap-2">
                    <IconeEditar className="h-4 w-4" />
                    Editar
                  </Link>
                  <button type="button" onClick={pedirRemocao} className="inline-flex min-h-11 items-center gap-2 rounded-controle border border-erro/30 px-4 text-sm font-semibold text-erro hover:bg-erro-fundo">
                    <IconeLixo className="h-4 w-4" />
                    Remover
                  </button>
                </div>
              )}
            </header>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
              {/* ---------- Os dados comunicados ---------- */}
              <section className="cartao self-start" aria-labelledby="titulo-dados">
                <h2 id="titulo-dados" className="titulo-seccao">
                  Dados comunicados
                </h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed">{ocorrencia.descricao}</p>

                {ocorrencia.foto && (
                  <a href={ocorrencia.foto} target="_blank" rel="noreferrer" className="mt-4 block w-fit overflow-hidden rounded-controle border border-contorno" title="Abrir a fotografia em tamanho real">
                    <img src={ocorrencia.foto} alt={`Fotografia: ${ocorrencia.titulo}`} className="max-h-80 w-full object-cover transition-transform hover:scale-[1.02]" />
                  </a>
                )}

                <dl className="mt-5 grid gap-4 border-t border-contorno pt-4 text-sm sm:grid-cols-2">
                  <Dado rotulo="Horta" valor={ocorrencia.horta?.nome} />
                  <Dado rotulo="Local" valor={textoLocal(ocorrencia.local)} />
                  <Dado rotulo="Comunicada por" valor={ocorrencia.autor?.nomeCompleto} />
                  <Dado rotulo="Comunicada em" valor={formatarDataHora(ocorrencia.criadoEm)} />
                  {!ocorrencia.foto && <Dado rotulo="Fotografia" valor="Sem fotografia anexada" />}
                </dl>
              </section>

              {/* ---------- O estado, a resposta e (Gestor) o tratamento ---------- */}
              <div className="space-y-6 self-start">
                <section className="cartao" aria-labelledby="titulo-estado">
                  <h2 id="titulo-estado" className="titulo-seccao">
                    Estado
                  </h2>
                  <Progresso estado={ocorrencia.estado} />

                  <div className="mt-5 border-t border-contorno pt-4">
                    <h3 className="text-sm font-semibold">Resposta do Gestor</h3>
                    {ocorrencia.resposta ? (
                      <p className="mt-2 whitespace-pre-line rounded-controle bg-fundo px-3 py-2.5 text-sm leading-relaxed">{ocorrencia.resposta}</p>
                    ) : (
                      <p className="mt-1 text-sm text-secundario">Ainda sem resposta.</p>
                    )}
                  </div>
                </section>

                {comoGestor && <PainelTratamento key={`${ocorrencia.estado}-${ocorrencia.resposta}`} ocorrencia={ocorrencia} aoGuardar={guardarTratamento} />}
              </div>
            </div>
          </>
        )}
      </div>

      <ModalConfirmar pedido={aRemover} aoFechar={() => setARemover(null)} />
    </AppLayout>
  );
}

// Aberta → Em análise → Resolvida (a encaminhada aparece à parte)
function Progresso({ estado }) {
  if (estado === 'ENCAMINHADA') return <p className="mt-3 text-sm text-secundario">{ESTADOS.ENCAMINHADA.explicacao}</p>;
  const etapas = ['ABERTA', 'EM_ANALISE', 'RESOLVIDA'];
  const atual = etapas.indexOf(estado);
  return (
    <>
      <ol className="mt-4 space-y-0">
        {etapas.map((e, i) => {
          const feito = i <= atual;
          return (
            <li key={e} className="relative flex gap-3 pb-4 last:pb-0">
              {i < etapas.length - 1 && <span aria-hidden="true" className={`absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-0.5 ${i < atual ? 'bg-principal' : 'bg-contorno'}`} />}
              <span
                className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                  feito ? 'border-principal bg-principal text-superficie' : 'border-contorno bg-superficie'
                }`}
              >
                {feito && <IconeVisto className="h-3.5 w-3.5" />}
              </span>
              <span className={`text-sm ${i === atual ? 'font-semibold' : feito ? '' : 'text-secundario'}`}>
                {ESTADOS[e].texto}
                {i === atual && <span className="sr-only"> (estado atual)</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-secundario">{ESTADOS[estado].explicacao}</p>
    </>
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

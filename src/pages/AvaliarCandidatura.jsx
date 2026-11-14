// Tudo acontece nesta página, para nunca perder de vista os dados em avaliação.
// O cartão "Avaliação" (à direita) muda conforme o "modo":
//   - 'ver':      botões Aprovar / Reprovar;
//   - 'aprovar':  confirmação, com o resultado da aprovação (passos 5 e 6);
//   - 'reprovar': motivo obrigatório e confirmação (fluxo 3.a).
// Depois da decisão, a página mostra a candidatura já decidida, com uma mensagem de sucesso.
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { classesInput, AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ResumoCandidatura from '../components/candidaturas/ResumoCandidatura.jsx';
import EstadoCandidatura from '../components/candidaturas/EstadoCandidatura.jsx';
import { NOMES_PAPEL, formatarData, referencia } from '../components/candidaturas/formatosCandidatura.js';
import {
  obterCandidaturaHorta,
  aprovarCandidatura,
  reprovarCandidatura,
} from '../services/candidatura.service.js';

const MOTIVO_MINIMO = 10;
const MOTIVO_MAXIMO = 1000;

function Dado({ rotulo, children }) {
  return (
    <div>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}

export default function AvaliarCandidatura() {
  const { idHorta, idCandidatura } = useParams();
  const location = useLocation();
  const { utilizador, terminarSessao } = useAuth();

  // Os filtros da lista, guardados ao abrir esta página, para o "Voltar" os repor
  const voltarPara = `/hortas/${idHorta}/candidaturas${location.state?.filtros ? `?${location.state.filtros}` : ''}`;

  const [candidatura, setCandidatura] = useState(null);
  const [erroCarregar, setErroCarregar] = useState('');
  const [modo, setModo] = useState('ver');
  const [motivo, setMotivo] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [tentativa, setTentativa] = useState(0); // para voltar a carregar (ex.: depois de um 409)


  useEffect(() => {
    let ativo = true;

    obterCandidaturaHorta(idHorta, idCandidatura)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) setCandidatura(corpo.dados.candidatura);
        else if (status === 401) terminarSessao();
        else
          setErroCarregar(
            status === 403
              ? 'Não tem permissão para gerir as candidaturas desta horta.'
              : status === 404 || status === 400
                ? 'Esta candidatura não existe nesta horta.'
                : corpo.mensagem ?? 'Não foi possível carregar a candidatura.',
          );
      })
      .catch(() => ativo && setErroCarregar('Não foi possível ligar ao servidor. Verifique a sua ligação.'));

    return () => {
      ativo = false;
    };
  }, [idHorta, idCandidatura, tentativa, terminarSessao]);

  // ---- Depois de uma decisão (ou de um erro), mostra a mensagem no topo ----
  const mostrarNoTopo = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  // Respostas de erro comuns a aprovar e reprovar
  const tratarErro = (status, corpo) => {
    if (status === 401) return terminarSessao();

    if (corpo.codigo === 'JA_DECIDIDA') setTentativa((n) => n + 1);


    if (corpo.codigo === 'COLABORACAO_ATIVA') {
      setCandidatura((c) => ({ ...c, avisos: { ...c.avisos, colaboracaoAtiva: corpo.dados.horta } }));
    }

    if (status === 400 && corpo.erros?.motivo) {
      setErro(corpo.erros.motivo[0]); // fica no modo "reprovar", para corrigir o motivo
      return;
    }

    setErro(corpo.mensagem ?? 'Não foi possível registar a decisão. Tente novamente.');
    setModo('ver');
    mostrarNoTopo();
  };

  const confirmarAprovacao = async () => {
    setErro('');
    setAEnviar(true);
    try {
      const { ok, status, corpo } = await aprovarCandidatura(idHorta, idCandidatura);
      if (ok) {
        setCandidatura(corpo.dados.candidatura); // já vem APROVADA, com o avaliador e a data
        setMensagem(corpo.mensagem); // passo 9: confirmação ao Gestor
        setModo('ver');
        mostrarNoTopo();
      } else {
        tratarErro(status, corpo);
      }
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const confirmarReprovacao = async (e) => {
    e.preventDefault();
    setErro('');
    setAEnviar(true);
    try {
      const { ok, status, corpo } = await reprovarCandidatura(idHorta, idCandidatura, motivo);
      if (ok) {
        setCandidatura(corpo.dados.candidatura);
        setMensagem(corpo.mensagem);
        setMotivo('');
        setModo('ver');
        mostrarNoTopo();
      } else {
        tratarErro(status, corpo);
      }
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  if (erroCarregar) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <AlertaErro>{erroCarregar}</AlertaErro>
        <Link to={voltarPara} className="botao-secundario mt-6">
          Voltar às candidaturas
        </Link>
      </AppLayout>
    );
  }

  if (!candidatura) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <p className="text-sm text-secundario">A carregar a candidatura…</p>
      </AppLayout>
    );
  }

  const c = candidatura;
  const primeiroNome = c.candidato.nomeCompleto.split(' ')[0];
  const ePendente = c.estado === 'PENDENTE';
  const eColaborador = c.papelPretendido === 'COLABORADOR';
  const ePropria = c.candidato.id === utilizador?.id; // ninguém avalia a sua própria candidatura
  const impedimento = c.avisos?.colaboracaoAtiva; // RF020: colaboração ativa noutra horta
  const motivoValido = motivo.trim().length >= MOTIVO_MINIMO;

  return (
    <AppLayout caminhoAtual="Candidaturas">
      <Link to={voltarPara} className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
        ← Candidaturas
      </Link>

      <h1 className="titulo-pagina mt-4 sm:text-3xl">
        {ePendente ? 'Avaliar candidatura' : 'Candidatura'} {referencia(c.id)}
      </h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        {c.candidato.nomeCompleto} · {c.horta.nome} · {NOMES_PAPEL[c.papelPretendido]}
      </p>

      <AlertaSucesso>{mensagem}</AlertaSucesso>
      <AlertaErro>{modo === 'ver' ? erro : ''}</AlertaErro>

      {/* Duas colunas a partir de "lg": os dados à esquerda, o estado e a decisão à direita */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ResumoCandidatura
            dados={{
              id: c.id,
              nomeHorta: c.horta.nome,
              papelPretendido: c.papelPretendido,
              submetidoEm: c.submetidoEm,
              nomeCompleto: c.candidato.nomeCompleto,
              email: c.candidato.email,
              moradaLn1: c.moradaLn1,
              moradaLn2: c.moradaLn2,
              codPostal: c.codPostal,
              concelho: c.codigoPostal?.concelho,
              comprovativoMorada: c.comprovativoMorada,
              cartaMotivacao: c.cartaMotivacao,
              versaoRegras: c.regulamento.versao,
              regrasPublicadasEm: c.regulamento.publicadoEm,
              regrasAceitesEm: c.regrasAceitesEm,
            }}
          />
        </div>

        <aside className="space-y-6">
          {/* ============ Estado ============ */}
          <section className="cartao" aria-labelledby="titulo-estado">
            <h2 id="titulo-estado" className="titulo-seccao">
              Estado da candidatura
            </h2>
            <div className="mt-4">
              <EstadoCandidatura estado={c.estado} />
            </div>
            <dl className="mt-4 space-y-4">
              <Dado rotulo="Submissão">{formatarData(c.submetidoEm)}</Dado>
              {c.avaliadoEm && <Dado rotulo="Decisão">{formatarData(c.avaliadoEm)}</Dado>}
              {c.avaliador && <Dado rotulo="Decisor">{c.avaliador.nomeCompleto}</Dado>}
            </dl>
            {ePendente && (
              <p className="mt-4 text-apoio text-secundario">Decisão ainda não tomada.</p>
            )}
            {c.estado === 'ATRIBUIDA' && c.atribuicoes?.[0] && (
              <Link
                to={`/atribuicoes/${c.atribuicoes[0].id}`}
                className="botao-secundario mt-4"
              >
                Ver detalhes da atribuição
              </Link>
            )}
          </section>

          {/* ============ Já decidida: o resultado ============ */}
          {c.estado === 'APROVADA' && (
            <section className="cartao" aria-labelledby="titulo-resultado">
              <h2 id="titulo-resultado" className="titulo-seccao">
                {eColaborador ? 'Colaboração ativa' : 'Aguarda atribuição de talhão'}
              </h2>
              <p className="mt-3 text-sm">
                {eColaborador
                  ? `${primeiroNome} está associado(a) à ${c.horta.nome} como Colaborador(a) desde ${formatarData(c.avaliadoEm)}.`
                  : `A aprovação não atribui um talhão. ${primeiroNome} fica disponível para a atribuição de um talhão nesta horta.`}
              </p>
            </section>
          )}

          {c.estado === 'REPROVADA' && (
            <section className="cartao" aria-labelledby="titulo-motivo">
              <h2 id="titulo-motivo" className="titulo-seccao">
                Motivo da reprovação
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm">{c.motivo}</p>
            </section>
          )}

          {/* ============ Pendente: a avaliação ============ */}
          {ePendente && ePropria && (
            <section className="cartao" aria-labelledby="titulo-avaliacao">
              <h2 id="titulo-avaliacao" className="titulo-seccao">
                Avaliação
              </h2>
              <p className="mt-3 text-sm">Esta candidatura é sua. Não a pode avaliar.</p>
            </section>
          )}

          {ePendente && !ePropria && (
            <section className="cartao" aria-labelledby="titulo-avaliacao" aria-live="polite">
              {/* ---- Modo "ver": os dois botões ---- */}
              {modo === 'ver' && (
                <>
                  <h2 id="titulo-avaliacao" className="titulo-seccao">
                    Avaliação
                  </h2>

                  {impedimento ? (
                    // Fluxo 4.a / RF020: aprovação impedida (a reprovação continua possível)
                    <div className="mt-4 rounded-cartao border border-erro/30 bg-erro-fundo p-4 text-sm" role="alert">
                      <p className="font-semibold text-erro">Aprovação impedida</p>
                      <p className="mt-1">
                        {primeiroNome} tem uma colaboração ativa na <strong>{impedimento.nome}</strong>. Só pode iniciar
                        uma nova colaboração depois de a anterior terminar.
                      </p>
                      <p className="mt-2 text-apoio text-secundario">A candidatura mantém-se pendente.</p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm">Consulte os dados e o comprovativo antes de decidir.</p>
                  )}

                  <p className="mt-3 text-apoio text-secundario">
                    {eColaborador
                      ? 'A aprovação ativa a colaboração na horta.'
                      : 'A aprovação não atribui um talhão.'}{' '}
                    A reprovação exige um motivo, que fica visível para o candidato.
                  </p>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                    <button
                      type="button"
                      onClick={() => {
                        setErro('');
                        setMensagem('');
                        setModo('aprovar');
                      }}
                      disabled={Boolean(impedimento)}
                      className="botao-principal"
                    >
                      Aprovar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setErro('');
                        setMensagem('');
                        setModo('reprovar');
                      }}
                      className="botao-secundario"
                    >
                      Reprovar
                    </button>
                  </div>
                </>
              )}

              {/* ---- Modo "aprovar": passos 5 e 6 ---- */}
              {modo === 'aprovar' && (
                <>
                  <h2 id="titulo-avaliacao" className="titulo-seccao">
                    Confirmar aprovação
                  </h2>

                  {/* Passo 5: o resultado da operação, antes de confirmar */}
                  <div className="mt-4 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm">
                    {eColaborador ? (
                      <>
                        <p className="font-semibold">A colaboração fica ativa</p>
                        <p className="mt-1">
                          {primeiroNome} passa a Colaborador(a) da {c.horta.nome} e ganha acesso às tarefas da horta.
                          Não são atribuídos talhões.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold">A aprovação não atribui um talhão</p>
                        <p className="mt-1">
                          A candidatura passa a Aprovada e {primeiroNome} fica a aguardar a atribuição de um talhão.
                        </p>
                      </>
                    )}
                  </div>

                  <p className="mt-3 text-apoio text-secundario">
                    A decisão fica registada em nome de {utilizador?.nomeCompleto}, com a data de hoje, e o candidato é
                    notificado.
                  </p>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                    <button type="button" onClick={confirmarAprovacao} disabled={aEnviar} className="botao-principal">
                      {aEnviar ? 'A registar…' : 'Confirmar aprovação'}
                    </button>
                    {/* Fluxo 6.a: cancelar → a candidatura mantém-se pendente */}
                    <button type="button" onClick={() => setModo('ver')} disabled={aEnviar} className="botao-secundario">
                      Cancelar
                    </button>
                  </div>
                </>
              )}

              {/* ---- Modo "reprovar": fluxo 3.a ---- */}
              {modo === 'reprovar' && (
                <form onSubmit={confirmarReprovacao} noValidate>
                  <h2 id="titulo-avaliacao" className="titulo-seccao">
                    Reprovar candidatura
                  </h2>

                  <label htmlFor="motivo" className="mt-4 mb-1.5 block text-sm">
                    Motivo da reprovação *
                  </label>
                  <textarea
                    id="motivo"
                    rows={5}
                    autoFocus
                    maxLength={MOTIVO_MAXIMO}
                    value={motivo}
                    onChange={(e) => {
                      setMotivo(e.target.value);
                      if (erro) setErro('');
                    }}
                    placeholder="Ex.: O comprovativo apresentado não permite confirmar a morada indicada."
                    className={`${classesInput(erro)} resize-y`}
                    aria-describedby="ajuda-motivo"
                    aria-invalid={Boolean(erro)}
                  />
                  <div className="mt-1 flex justify-between gap-3 text-apoio">
                    <span id="ajuda-motivo" className={erro ? 'text-erro' : 'text-secundario'}>
                      {erro || `Pelo menos ${MOTIVO_MINIMO} caracteres.`}
                    </span>
                    <span className="shrink-0 text-secundario">
                      {motivo.length}/{MOTIVO_MAXIMO}
                    </span>
                  </div>

                  <div className="mt-4 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm">
                    A candidatura passa a <strong>Reprovada</strong>. O motivo fica visível para {primeiroNome}, que é
                    notificado(a) da decisão.
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                    <button type="submit" disabled={aEnviar || !motivoValido} className="botao-principal">
                      {aEnviar ? 'A registar…' : 'Confirmar reprovação'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModo('ver');
                        setErro('');
                      }}
                      disabled={aEnviar}
                      className="botao-secundario"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </aside>
      </div>

      <div className="mt-6">
        <Link to={voltarPara} className="botao-secundario">
          Voltar às candidaturas
        </Link>
      </div>
    </AppLayout>
  );
}

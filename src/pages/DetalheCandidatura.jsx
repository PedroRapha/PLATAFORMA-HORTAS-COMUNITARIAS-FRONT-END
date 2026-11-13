// src/pages/DetalheCandidatura.jsx  (rota /candidaturas/:idCandidatura)
// Uma candidatura do próprio utilizador, com o que muda conforme o estado:
//   - Pendente:  aguarda avaliação;
//   - Aprovada:  decisão, decisor, e o que acontece a seguir (RF016);
//   - Reprovada: decisão, decisor e o MOTIVO (RF016), com a opção de submeter outra.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ResumoCandidatura from '../components/candidaturas/ResumoCandidatura.jsx';
import CartaoHorta from '../components/candidaturas/CartaoHorta.jsx';
import EstadoCandidatura from '../components/candidaturas/EstadoCandidatura.jsx';
import { NOMES_PAPEL, formatarData, referencia } from '../components/candidaturas/formatosCandidatura.js';
import { obterCandidatura, obterCandidaturaParaAtribuicao } from '../services/candidatura.service.js';
import AtribuirTalhaoModal from '../components/gestaoTalhao/AtribuirTalhaoModal.jsx';
import { usePapeis } from '../context/PapelContext.jsx';

function Dado({ rotulo, children }) {
  return (
    <div>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-1 text-sm">{children}</dd>
    </div>
  );
}

export default function DetalheCandidatura({ emGestao = false }) {
  const { idCandidatura } = useParams();
  const { utilizador, terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();

  const [modalAberto, setModalAberto] = useState(false);
  const [mensagemAtribuicao, setMensagemAtribuicao] = useState('');
  const [candidatura, setCandidatura] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    setCandidatura(null);
    setErro('');
    setModalAberto(false);
    setMensagemAtribuicao('');

    const consultar = emGestao
      ? obterCandidaturaParaAtribuicao
      : obterCandidatura;

    consultar(idCandidatura)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) setCandidatura(corpo.dados.candidatura);
        else if (status === 401) terminarSessao();
        else setErro(status === 404 || status === 400 ? 'Esta candidatura não existe.' : corpo.mensagem ?? 'Não foi possível carregar a candidatura.');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'));

    return () => {
      ativo = false;
    };
  }, [idCandidatura, terminarSessao, emGestao]);//emGestao faz que a mudança de contexto volte a renderizar este efeito

  if (erro) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <AlertaErro>{erro}</AlertaErro>
        <Link to="/candidaturas" className="botao-secundario mt-6">
          Minhas candidaturas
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

  const papel = perfilAtual?.papel?.abreviacao;
  const podeGerirHorta = papel === 'ADM' || (
    papel === 'GES' && Number(perfilAtual?.horta?.id) === Number(c.horta.id)
  );

  const podeAtribuir =
    emGestao && podeGerirHorta && Boolean(utilizador) && Number(c.idCandidato) !== Number(utilizador.id) &&
    c.estado === 'APROVADA' && c.papelPretendido === 'UTILIZADOR_TALHAO';

  const decisor = c.avaliador?.nomeCompleto;

  return (
    <AppLayout caminhoAtual="Candidaturas">
      <h1 className="titulo-pagina sm:text-3xl">Candidatura {referencia(c.id)}</h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        {c.horta.nome} · {NOMES_PAPEL[c.papelPretendido]}
      </p>

      <AlertaSucesso>{mensagemAtribuicao}</AlertaSucesso>

      {/* Faixa com a decisão (RF016) */}
      {c.estado === 'APROVADA' && (
        <AlertaSucesso>
          <strong>Candidatura aprovada.</strong> {decisor ? `Aprovada por ${decisor}` : 'Aprovada'} em{' '}
          {formatarData(c.avaliadoEm)}.
        </AlertaSucesso>
      )}
      {c.estado === 'REPROVADA' && (
        <AlertaErro>
          <strong>Candidatura reprovada.</strong> Decisão {decisor ? `de ${decisor} ` : ''}em{' '}
          {formatarData(c.avaliadoEm)}. Consulte o motivo abaixo.
        </AlertaErro>
      )}

      {/* Duas colunas a partir de "lg": os dados à esquerda, o estado e a horta à direita */}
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
          {/* ---- Estado ---- */}
          <section className="cartao" aria-labelledby="titulo-estado">
            <h2 id="titulo-estado" className="titulo-seccao">
              Estado da candidatura
            </h2>
            <div className="mt-4">
              <EstadoCandidatura estado={c.estado} />
            </div>
            <dl className="mt-4 space-y-4">
              <Dado rotulo="Submissão">{formatarData(c.submetidoEm)}</Dado>
              {c.avaliadoEm && (
                <Dado rotulo="Decisão">
                  {c.estado === 'APROVADA' || c.estado === 'ATRIBUIDA'
                    ? 'Aprovada'
                    : 'Reprovada'} em {formatarData(c.avaliadoEm)}
                </Dado>
              )}
              {decisor && <Dado rotulo="Decisor">{decisor}</Dado>}
            </dl>
            {c.estado === 'PENDENTE' && (
              <p className="mt-4 text-apoio text-secundario">
                Decisão ainda não tomada. A candidatura aguarda avaliação pelo Gestor da horta.
              </p>
            )}
          </section>

          {/* ---- O que significa o estado ---- */}
          {c.estado === 'PENDENTE' && (
            <section className="cartao" aria-labelledby="titulo-aguarda">
              <h2 id="titulo-aguarda" className="titulo-seccao">
                Aguarda avaliação
              </h2>
              <p className="mt-3 text-sm">
                A decisão e, em caso de reprovação, o respetivo motivo aparecem aqui depois da avaliação.
              </p>
            </section>
          )}

          {c.estado === 'APROVADA' && (
            <section className="cartao" aria-labelledby="titulo-participacao">
              <h2 id="titulo-participacao" className="titulo-seccao">
                Participação
              </h2>
              <p className="mt-3 text-sm">
                {c.papelPretendido === 'UTILIZADOR_TALHAO'
                  ? 'A aprovação não atribui logo um talhão. O Gestor da horta vai atribuir-lhe um talhão quando houver disponibilidade.'
                  : 'O Gestor da horta vai ativar a sua colaboração. A partir daí, pode participar nas tarefas da horta.'}
              </p>
              {podeAtribuir && (
                <button
                  type="button"
                  className="botao-principal mt-4"
                  onClick={() => setModalAberto(true)}
                >
                  Atribuir talhão
                </button>
              )}
            </section>
          )}

          {c.estado === 'ATRIBUIDA' && (
            <section
              className="cartao"
              aria-labelledby="titulo-candidatura-atribuida"
            >
              <h2 id="titulo-candidatura-atribuida" className="titulo-seccao">
                Talhão atribuído
              </h2>

              <p className="mt-3 text-sm">
                Esta candidatura já deu origem a uma atribuição de talhão.
                {c.atribuicoes?.[0] && (
                  <Link
                    to={`/atribuicoes/${c.atribuicoes[0].id}`}
                    className='botao-secundario mt-4'
                  >
                    Ver detalhes da atribuição
                  </Link>
                )}
              </p>
            </section>
          )}

          {c.estado === 'REPROVADA' && (
            <section className="cartao" aria-labelledby="titulo-motivo">
              <h2 id="titulo-motivo" className="titulo-seccao">
                Motivo da reprovação
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm">{c.motivo ?? 'Sem motivo indicado.'}</p>
            </section>
          )}

          <CartaoHorta horta={c.horta} />
        </aside>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link to="/candidaturas" className="botao-secundario">
          Minhas candidaturas
        </Link>
        {/* Depois de uma reprovação, pode tentar de novo (já com a horta e o papel escolhidos) */}
        {c.estado === 'REPROVADA' && (
          <Link
            to={`/candidaturas/nova?horta=${c.horta.id}&papel=${c.papelPretendido}`}
            className="botao-principal"
          >
            Submeter nova candidatura
          </Link>
        )}
      </div>

      {podeAtribuir && modalAberto && (
        <AtribuirTalhaoModal
          candidatura={c}
          idHorta={c.horta.id}
          aoFechar={() => setModalAberto(false)}
          aoSessaoExpirada={terminarSessao}
          aoGuardar={(atribuicao) => {
            setModalAberto(false);
            setCandidatura((atual) =>
              atual?.id === c.id
                ? {
                    ...atual,
                    estado: 'ATRIBUIDA',
                    atribuicoes: [{ id: atribuicao.id }],
                  }
                : atual,
            );
            setMensagemAtribuicao('Atribuicao registada com sucesso.');
          }}
        />
      )}
    </AppLayout>
  );
}

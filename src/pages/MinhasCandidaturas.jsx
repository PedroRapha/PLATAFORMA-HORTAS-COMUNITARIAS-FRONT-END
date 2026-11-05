// src/pages/MinhasCandidaturas.jsx  (rota /candidaturas)
// As candidaturas do utilizador, a mais recente primeiro, com o estado de cada uma.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';
import { IconeMais } from '../components/gerais/Icones.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import EstadoCandidatura from '../components/candidaturas/EstadoCandidatura.jsx';
import { NOMES_PAPEL, formatarData, referencia } from '../components/candidaturas/formatosCandidatura.js';
import { listarMinhasCandidaturas } from '../services/candidatura.service.js';

export default function MinhasCandidaturas() {
  const { utilizador, terminarSessao } = useAuth();

  const [candidaturas, setCandidaturas] = useState([]);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    listarMinhasCandidaturas()
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) setCandidaturas(corpo.dados.candidaturas);
        else if (status === 401) terminarSessao();
        else setErro(corpo.mensagem ?? 'Não foi possível carregar as candidaturas.');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));

    return () => {
      ativo = false;
    };
  }, [terminarSessao]);

  const pendentes = candidaturas.filter((c) => c.estado === 'PENDENTE');

  return (
    <AppLayout caminhoAtual="Candidaturas">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina sm:text-3xl">Minhas candidaturas</h1>
          <p className="mt-2 text-sm text-secundario sm:text-base">
            Consulte os dados submetidos e o estado de avaliação de cada candidatura.
          </p>
        </div>
        <Link to="/candidaturas/nova" className="botao-principal">
          <IconeMais tamanho={16} />
          Submeter candidatura
        </Link>
      </div>

      <AlertaErro>{erro}</AlertaErro>

      {/* Aviso quando há candidaturas à espera de avaliação */}
      {pendentes.length > 0 && (
        <div className="mt-6 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm" role="status">
          <p className="font-semibold text-aviso">
            {pendentes.length === 1
              ? `A candidatura ${referencia(pendentes[0].id)} está pendente`
              : `Tem ${pendentes.length} candidaturas pendentes`}
          </p>
          <p className="mt-1 text-secundario">
            Aguarda(m) avaliação pelo Gestor da horta. A submissão não ativa a participação nem atribui um talhão.
          </p>
        </div>
      )}

      <section className="cartao mt-6" aria-labelledby="titulo-lista">
        <h2 id="titulo-lista" className="titulo-seccao">
          As suas candidaturas
        </h2>

        {aCarregar ? (
          <p className="mt-4 text-sm text-secundario">A carregar…</p>
        ) : candidaturas.length === 0 && !erro ? (
          <div className="mt-4">
            <p className="text-sm">Ainda não apresentou nenhuma candidatura.</p>
            <p className="mt-1 text-apoio text-secundario">
              Pode candidatar-se a uma horta como Utilizador de Talhão ou Colaborador.
            </p>
          </div>
        ) : (
          <>
            <ul className="mt-5 space-y-4">
              {candidaturas.map((c) => (
                <li key={c.id}>
                  {/* O cartão inteiro abre o detalhe */}
                  <Link
                    to={`/candidaturas/${c.id}`}
                    className="block rounded-cartao border border-contorno p-4 transition-colors hover:border-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-apoio font-medium uppercase tracking-wide text-secundario">Candidatura</p>
                        <p className="font-semibold">{referencia(c.id)}</p>
                      </div>
                      <EstadoCandidatura estado={c.estado} />
                    </div>

                    {/* Rótulo → valor: em coluna no telemóvel, em duas colunas a partir de "sm" */}
                    <dl className="mt-4 grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
                      <dt className="text-secundario">Candidato</dt>
                      <dd className="font-medium">{utilizador?.nomeCompleto}</dd>
                      <dt className="text-secundario">Horta</dt>
                      <dd className="font-medium">{c.horta.nome}</dd>
                      <dt className="text-secundario">Papel</dt>
                      <dd className="font-medium">{NOMES_PAPEL[c.papelPretendido]}</dd>
                      <dt className="text-secundario">Submetida em</dt>
                      <dd className="font-medium">{formatarData(c.submetidoEm)}</dd>
                    </dl>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-apoio text-secundario">
              {candidaturas.length} candidatura{candidaturas.length === 1 ? '' : 's'} · a mais recente primeiro
            </p>
          </>
        )}
      </section>
    </AppLayout>
  );
}

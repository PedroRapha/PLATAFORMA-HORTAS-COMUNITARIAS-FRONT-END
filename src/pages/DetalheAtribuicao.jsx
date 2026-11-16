import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import HistoricoAtribuicao from "../components/gestaoTalhao/HistoricoAtribuicao.jsx";
import { AlertaErro } from "../components/gerais/CamposFormulario.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { obterAtribuicao } from "../services/atribuicao.service.js";
import {
    situacoesAtribuicao,
    formatarDataAtribuicao,
} from "../components/gestaoTalhao/formatosAtribuicao.js";

export default function DetalheAtribuicao() {
    const { idAtribuicao } = useParams();
    const { utilizador, terminarSessao } = useAuth();
    const [resultado, setResultado] = useState(null);

    useEffect(() => {
        let aceitaResposta = true;

        async function carregar() {
            try {
                const { ok, status, corpo } = await obterAtribuicao(idAtribuicao);

                if (!aceitaResposta) return;

                if (status === 401) {
                    terminarSessao();
                    return;
                }

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível consultar a atribuição.');
                }

                setResultado({ idAtribuicao, atribuicao: corpo.dados.atribuicao });
            } catch (erro) {
                if (aceitaResposta) setResultado({ idAtribuicao, erro: erro.message });
            }
        }

        carregar();

        return () => {
            aceitaResposta = false;
        };
    }, [idAtribuicao, terminarSessao]);

    const atual = resultado?.idAtribuicao === idAtribuicao ? resultado : null;
    const atribuicao = atual?.atribuicao;
    const talhao = atribuicao?.talhao;
    const situacao = situacoesAtribuicao[atribuicao?.situacao];

    const destinoCandidatura = atribuicao?.utilizador.id === utilizador?.id
        ? `/candidaturas/${atribuicao?.idCandidatura}`
        : `/candidaturas/gestao/${atribuicao?.idCandidatura}`;

    return (
        <AppLayout caminhoAtual="Atribuição">
            <h1 className="titulo-pagina">Detalhes da atribuição</h1>

            {!atual && <p role="status" className="mt-4">A carregar a atribuição...</p>}
            {atual?.erro && <AlertaErro>{atual.erro}</AlertaErro>}

            {atribuicao && (
                <>
                    <section className="cartao mt-6" aria-labelledby="titulo-resumo-atribuicao">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h2 id="titulo-resumo-atribuicao" className="titulo-seccao break-words">
                                    {talhao.nome}
                                </h2>
                                <p className="mt-1 text-sm text-secundario">
                                    {talhao.horta.nome}
                                </p>
                            </div>

                            {situacao && (
                                <span className={`inline-flex shrink-0 rounded-full px-3 py-1 text-apoio font-medium ${situacao.classes}`}>
                                    {situacao.texto}
                                </span>
                            )}
                        </div>

                        <div className="mt-6 grid gap-5 border-t border-contorno pt-5 sm:grid-cols-2">
                            <dl className="text-sm">
                                <dt className="font-semibold">Utilizador</dt>
                                <dd className="mt-2">{atribuicao.utilizador.nomeCompleto}</dd>
                            </dl>

                            <div>
                                <h3 className="text-sm font-semibold">Período de Utilização</h3>

                                <dl className="mt-2 space-y-3 text-sm">
                                    <div className="flex items-baseline gap-2">
                                        <dt className="text-secundario">Início</dt>
                                        <dd>{formatarDataAtribuicao(atribuicao.dataInicio)}</dd>
                                    </div>

                                    <div className="flex items-baseline gap-2">
                                        <dt className="text-secundario">Último dia</dt>
                                        <dd>{formatarDataAtribuicao(atribuicao.dataFim)}</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </section>

                    <HistoricoAtribuicao atribuicao={atribuicao} />

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Link
                            to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
                            className="botao-secundario"
                        >
                            Ver talhão
                        </Link>
                        <Link
                            to={destinoCandidatura}
                            className="botao-secundario"
                        >
                            Ver candidatura associada
                        </Link>
                    </div>
                </>
            )}
        </AppLayout>
    );
}
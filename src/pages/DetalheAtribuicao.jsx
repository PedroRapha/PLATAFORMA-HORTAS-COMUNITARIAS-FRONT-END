import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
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
                if(aceitaResposta) setResultado({ idAtribuicao, erro: erro.message });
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

    const destinoCandidatura = atribuicao?.utilizador.id === utilizador?.id
        ? `/candidaturas/${atribuicao?.idCandidatura}`
        : `/candidaturas/gestao/${atribuicao?.idCandidatura}`;

    return (
        <AppLayout caminhoAtual="Atribuição">
            <h1 className="titulo-pagina">Detalhes da atribuição</h1>

            {!atual && <p role="status" className="mt-4">A carregar a atribuição...</p>}
            {atual?.erro && <AlertaErro>{atual.erro}</AlertaErro>}

            {atribuicao && (
                <section className="cartao mt-6">
                    <h2 className="titulo-seccao">{talhao.nome}</h2>
                    <p className="mt-1 text-secundario">{talhao.horta.nome}</p>

                    <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-secundario">Utilizador</dt>
                            <dd>{atribuicao.utilizador.nomeCompleto}</dd>
                        </div>
                        <div>
                            <dt className="text-secundario">Situação</dt>
                            <dd>{situacoesAtribuicao[atribuicao.situacao]?.texto}</dd>
                        </div>
                        <div>
                            <dt className="text-secundario">Início</dt>
                            <dd>{formatarDataAtribuicao(atribuicao.dataInicio)}</dd>
                        </div>
                        <div>
                            <dt className="text-secundario">Último dia</dt>
                            <dd>{formatarDataAtribuicao(atribuicao.dataFim)}</dd>
                        </div>
                        {atribuicao.motivoTermino && (
                            <div className="sm:col-span-2">
                                <dt className="text-secundario">Registo de término</dt>
                                <dd className="whitespace-pre-line">{atribuicao.motivoTermino}</dd>
                            </div>
                        )}
                    </dl>

                    <div className="mt-6 flex flex-wrap gap-3">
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
                </section>
            )}
        </AppLayout>
    );
}
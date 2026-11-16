import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AtribuirTalhaoModal from "./AtribuirTalhaoModal.jsx";
import TerminarAtribuicaoModal from "./TerminarAtribuicaoModal.jsx";

import {
    AlertaErro,
    AlertaSucesso,
    classesInput,
} from "../gerais/CamposFormulario.jsx";

import {
    listarAtribuicoesDoTalhao,
} from "../../services/atribuicao.service.js";

import {
    situacoesAtribuicao,
    formatarDataAtribuicao,
    opcoesFiltroAtribuicao,
} from './formatosAtribuicao.js';

export default function SeccaoAtribuicoes({ talhao, aoSessaoExpirada }) {
    const [atribuicoes, setAtribuicoes] = useState([]);
    const [filtro, setFiltro] = useState('ATUAIS');
    const [formulario, setFormulario] = useState(false);
    const [acaoPendente, setAcaoPendente] = useState(null);
    const [aCarregar, setACarrregar] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            try {
                const { ok, status, corpo } = await listarAtribuicoesDoTalhao(talhao.id);

                if (!aceitarResposta) return;

                if (status === 401) {
                    aoSessaoExpirada();
                    return;
                }

                if (!ok) {
                    setErro(
                        corpo.mensagem ??
                        'Não foi possível consultar as atribuições',
                    );

                    return;
                }

                const lista = corpo.dados?.atribuicoes;

                if (!Array.isArray(lista)) {
                    setErro('A resposta das atribuições é inválida.');
                    return;
                }

                setAtribuicoes(lista);
            } catch {
                if (aceitarResposta) {
                    setErro('Não foi possível ligar ao servidor.');
                }
            } finally {
                if (aceitarResposta) setACarrregar(false);
            }
        }

        carregar();

        return () => aceitarResposta = false;
    }, [talhao.id, tentativa, aoSessaoExpirada]);

    function recarregarLista() {
        setACarrregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    //filtra as atribuições, escondendo as terminadas
    const atribuicoesVisiveis = atribuicoes.filter(({ situacao }) => {
        if (filtro === 'TODAS') return true;

        if (filtro === 'ATUAIS') return situacao === 'AGENDADA' || situacao === 'EM_VIGOR';

        return situacao === filtro;
    });

    return (
        <section className="cartao mt-6" aria-labelledby="titulo-atribuicoes">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="titulo-atribuicoes" className="titulo-seccao">
                    Atribuições
                </h2>

                <button
                    type="button"
                    className="botao-secundario"
                    onClick={() => {
                        setMensagem('');
                        setFormulario({ atribuicao: null });
                    }}
                >
                    Atribuir talhão
                </button>
            </div>

            <AlertaSucesso>{mensagem}</AlertaSucesso>

            {aCarregar && (
                <p role="status" className="mt-4 text-sm text-secundario">
                    A carregar atribuicoes...
                </p>
            )}

            {erro && (
                <>
                    <AlertaErro>{erro}</AlertaErro>

                    <button
                        type="button"
                        className="botao-secundario mt-4"
                        onClick={recarregarLista}
                    >
                        Tentar novamente
                    </button>
                </>
            )}

            {!aCarregar && !erro && (
                <>
                    <div className="mt-6 max-w-xs">
                        <label
                            htmlFor="filtro-atribuicoes"
                            className="mb-2 block text-sm"
                        >
                            Situação
                        </label>

                        <select
                            id="filtro-atribuicoes"
                            className={classesInput()}
                            value={filtro}
                            onChange={(evento) => setFiltro(evento.target.value)}
                        >
                            {opcoesFiltroAtribuicao.map(({ valor, texto}) => (
                                <option key={valor} value={valor}>
                                    {texto}
                                </option>
                            ))}
                        </select>
                    </div>

                    {atribuicoesVisiveis.length === 0 ? (
                        <p className="mt-4 text-sm text-secundario">
                            {atribuicoes.length === 0
                                ? 'Este talhão ainda não tem atribuições.'
                                : 'Não há atribuições para o filtro selecionado.'}
                        </p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-center text-sm">
                                <caption className="sr-only">
                                    Atribuições de {talhao.nome}
                                </caption>

                                <thead className="bg-suave text-secundario">
                                    <tr>
                                        <th scope="col" className="px-3 py-3 text-center">Utilizador</th>
                                        <th scope="col" className="px-3 py-3 text-center">Início</th>
                                        <th scope="col" className="px-3 py-3 text-center">Fim</th>
                                        <th scope="col" className="px-3 py-3 text-center">Situação</th>
                                        <th scope="col" className="w-px px-3 py-3 text-center">Ações</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {atribuicoesVisiveis.map((atribuicao) => {
                                        const situacao = situacoesAtribuicao[atribuicao.situacao];

                                        return (
                                            <tr key={atribuicao.id} className="border-b border-contorno">
                                                <th scope="row" className="px-3 py-3 font-medium">
                                                    <Link
                                                        to={`/atribuicoes/${atribuicao.id}`}
                                                        className="text-principal underline underline-offset-4"
                                                    >
                                                        {atribuicao.utilizador.nomeCompleto}
                                                    </Link>
                                                </th>

                                                <td className="whitespace-nowrap px-3 py-3">
                                                    {formatarDataAtribuicao(atribuicao.dataInicio)}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-3">
                                                    {formatarDataAtribuicao(atribuicao.dataFim)}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <span className={`whitespace-nowrap rounded-full px-2 py-1 ${situacao.classes}`}>
                                                        {situacao.texto}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="flex flex-nowrap justify-center gap-2">
                                                        {['AGENDADA', 'EM_VIGOR'].includes(atribuicao.situacao) && (
                                                            <button
                                                                type="button"
                                                                className="botao-secundario"
                                                                onClick={() => {
                                                                    setMensagem('');
                                                                    setFormulario({ atribuicao });
                                                                }}
                                                            >
                                                                Editar datas
                                                            </button>
                                                        )}

                                                        {atribuicao.situacao === 'EM_VIGOR' && (
                                                            <button
                                                                type="button"
                                                                className="botao-secundario"
                                                                onClick={() => {
                                                                    setMensagem('')
                                                                    setAcaoPendente({ atribuicao, acao: 'terminar' })
                                                                }}
                                                            >
                                                                Terminar utilização
                                                            </button>
                                                        )}
                                                        {atribuicao.situacao === 'AGENDADA' && (
                                                            <button
                                                                type="button"
                                                                className="botao-secundario"
                                                                onClick={() => {
                                                                    setMensagem('');
                                                                    setAcaoPendente({ atribuicao, acao: 'cancelar' });
                                                                }}
                                                            >
                                                                Cancelar utilização
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {formulario && (
                <AtribuirTalhaoModal
                    talhao={talhao}
                    atribuicao={formulario.atribuicao}
                    aoFechar={() => setFormulario(null)}
                    aoSessaoExpirada={aoSessaoExpirada}
                    aoGuardar={() => {
                        const foiEdicao = formulario.atribuicao !== null;

                        setFormulario(null);
                        setMensagem(
                            foiEdicao
                                ? 'Datas da atribuição atualizadas.'
                                : 'Atribuição registada com sucesso.'
                        );

                        if (!foiEdicao) setFiltro('ATUAIS');

                        recarregarLista();
                    }}
                />
            )}

            {acaoPendente && (
                <TerminarAtribuicaoModal
                    atribuicao={acaoPendente.atribuicao}
                    acao={acaoPendente.acao}
                    talhao={talhao}
                    aoFechar={() => setAcaoPendente(null)}
                    aoSessaoExpirada={aoSessaoExpirada}
                    aoConfirmar={() => {
                        const foiCancelamento = acaoPendente.acao === 'cancelar';

                        setAcaoPendente(null);
                        setMensagem(
                            foiCancelamento
                                ? 'Atribuição cancelada com sucesso.'
                                : 'Utilização terminada com sucesso.'
                        );
                        setFiltro(foiCancelamento ? 'CANCELADA' : 'TERMINADA');
                        recarregarLista();
                    }}
                />
            )}
        </section>
    )
}
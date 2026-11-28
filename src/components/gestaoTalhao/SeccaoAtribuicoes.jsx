import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
    const navigate = useNavigate();
    const [atribuicoes, setAtribuicoes] = useState([]);
    const [filtro, setFiltro] = useState('ATUAIS');
    const [formulario, setFormulario] = useState(false);
    const [acaoPendente, setAcaoPendente] = useState(null);
    const [aCarregar, setACarrregar] = useState(true);
    const [pagina, setPagina] = useState(1);
    const [paginacao, setPaginacao] = useState(null);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const permiteAlterar = talhao.estado !== 'ARQUIVADO';

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            try {
                const { ok, status, corpo } = await listarAtribuicoesDoTalhao(talhao.id, {
                    pagina,
                    situacao: filtro,
                });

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
                setPaginacao(corpo.dados.paginacao);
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
    }, [talhao.id, tentativa, aoSessaoExpirada, pagina, filtro]);

    function recarregarLista() {
        setACarrregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    return (
        <section className="cartao mt-6" aria-labelledby="titulo-atribuicoes">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="titulo-atribuicoes" className="titulo-seccao">
                    Atribuições
                </h2>

                {permiteAlterar && (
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
                )}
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
                            onChange={(evento) => {
                                setFiltro(evento.target.value);
                                setPagina(1);
                                recarregarLista();
                            }}
                        >
                            {opcoesFiltroAtribuicao.map(({ valor, texto }) => (
                                <option key={valor} value={valor}>
                                    {texto}
                                </option>
                            ))}
                        </select>
                    </div>

                    {atribuicoes.length === 0 ? (
                        <p className="mt-4 text-sm text-secundario">
                            {filtro === 'TODAS'
                                ? 'Este talhão ainda não tem atribuições.'
                                : 'Não há atribuições para a situação selecionada.'}
                        </p>
                    ) : (
                        <>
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
                                        {atribuicoes.map((atribuicao) => {
                                            const situacao = situacoesAtribuicao[atribuicao.situacao];

                                            return (
                                                <tr
                                                    key={atribuicao.id}
                                                    className="cursor-pointer border-b border-contorno hover:bg-suave focus-within:bg-suave"
                                                    onClick={(evento) => {
                                                        if (evento.target.closest('a, button')) return;

                                                        navigate(`/atribuicoes/${atribuicao.id}`)
                                                    }}
                                                >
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
                                                            {permiteAlterar && ['AGENDADA', 'EM_VIGOR'].includes(atribuicao.situacao) && (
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

                                                            {permiteAlterar && atribuicao.situacao === 'EM_VIGOR' && (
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
                                                            {permiteAlterar && atribuicao.situacao === 'AGENDADA' && (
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
                            {paginacao && paginacao.totalPaginas > 1 && (
                                <nav
                                    aria-label="Paginação das atribuições"
                                    className="mt-4 flex flex-wrap items-center justify-between gap-3"
                                >
                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        disabled={paginacao.pagina <= 1}
                                        onClick={() => {
                                            setPagina(paginacao.pagina - 1);
                                            recarregarLista();
                                        }}
                                    >
                                        Anterior
                                    </button>

                                    <p className="text-sm text-secundario">
                                        Página {paginacao.pagina} de {paginacao.totalPaginas}
                                        {' · '}{paginacao.total} atribuições
                                    </p>

                                    <button
                                        type="button"
                                        className="botao-secundario"
                                        disabled={paginacao.pagina >= paginacao.totalPaginas}
                                        onClick={() => {
                                            setPagina(paginacao.pagina + 1);
                                            recarregarLista();
                                        }}
                                    >
                                        Seguinte
                                    </button>
                                </nav>
                            )}
                        </>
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

                        if (!foiEdicao) {
                            setFiltro('ATUAIS');
                            setPagina(1);
                        }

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
                        setPagina(1);
                        recarregarLista();
                    }}
                />
            )}
        </section>
    )
}
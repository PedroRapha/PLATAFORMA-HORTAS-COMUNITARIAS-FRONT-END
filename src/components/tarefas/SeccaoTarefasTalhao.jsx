import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    AlertaErro,
    AlertaSucesso,
    classesInput,
} from "../gerais/CamposFormulario.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import {
    listarTarefasDoTalhao,
    registarExecucao,
    cancelarTarefa,
} from "../../services/tarefa.service.js";

import TabelaTarefas from "./TabelaTarefas.jsx";
import ExecucaoTarefaModal from "./ExecucaoTarefaModal.jsx";
import CancelarTarefaModal from "./CancelarTarefaModal.jsx";
import {
    estadosTarefa,
    tiposTarefa,
} from "./formatosTarefa.js"

export default function SeccaoTarefasTalhao({ idTalhao, idHorta, podeGerir = false }) {
    const { utilizador, terminarSessao } = useAuth();

    const [tarefas, setTarefas] = useState([]);
    const [paginacao, setPaginacao] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const [pagina, setPagina] = useState(1);
    const [estado, setEstado] = useState('TODAS');
    const [tipoTarefa, setTipoTarefa] = useState('TODAS');

    const [tarefaEmExecucao, setTarefaEmExecucao] = useState(null);
    const [concluir, setConcluir] = useState(false);
    const [tarefaACancelar, setTarefaACancelar] = useState(null);
    const [mensagem, setMensagem] = useState('');

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setTarefas([]);
            setPaginacao(null);

            try {
                const resposta = await listarTarefasDoTalhao(idTalhao, {
                    pagina,
                    estado,
                    tipoTarefa,
                });

                if (!aceitarResposta) return;

                if (resposta.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!resposta.ok) {
                    throw new Error(
                        resposta.corpo.mensagem ??
                        'Não foi possível consultar as tarefas.',
                    );
                }

                const dados = resposta.corpo.dados;

                if (
                    !Array.isArray(dados?.tarefas) ||
                    !dados?.paginacao
                ) {
                    throw new Error(
                        'A resposta das tarefas é inválida.',
                    );
                }

                //se mudar o filtro, o número total de páginas pode mudar
                // então voltamos à última página válida
                if (pagina > dados.paginacao.totalPaginas) {
                    setPagina(dados.paginacao.totalPaginas);
                    return;
                }

                setTarefas(dados.tarefas);
                setPaginacao(dados.paginacao);
            } catch (erro) {
                if (aceitarResposta) {
                    setErro(
                        erro.message ??
                        'Não foi possível ligar ao servidor.',
                    );
                }
            } finally {
                if (aceitarResposta) {
                    setACarregar(false);
                }
            }
        }

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [idTalhao, pagina, estado, tipoTarefa, tentativa, terminarSessao]);

    function recarregar() {
        setACarregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    //no estado atual da plataforma, apenas o próprio UT com atribuição válida pode gerir as tarefas
    function obterAcoes(tarefa) {
        const propria =
            podeGerir &&
            tarefa.criadaPor === utilizador?.id;

        const emAberto =
            tarefa.estado === 'PLANEADA' ||
            tarefa.estado === 'EM_CURSO';

        return {
            podeEditar: propria && tarefa.estado === 'PLANEADA',
            podeExecutar: propria && emAberto,
            podeCancelar: propria && emAberto,
        };
    }

    function abrirExecucao(tarefa, deveConcluir) {
        setMensagem('');
        setConcluir(deveConcluir);
        setTarefaEmExecucao(tarefa);
    }

    //se o modal receber null, significa sucesso. Se recebeu um objeto, significa erro
    function interpretarResposta(resposta) {
        if (resposta.status === 401) {
            terminarSessao();

            return { mensagem: 'A sessão terminou. Inicie sessão novamente.' };
        }

        if (!resposta.ok) {
            return {
                mensagem: resposta.corpo.mensagem,
                erros: resposta.corpo.erros,
            };
        }

        return null;
    }

    async function guardarExecucao(dados) {
        const resposta = await registarExecucao(tarefaEmExecucao.id, dados);

        return interpretarResposta(resposta);
    }

    async function confirmarCancelamento() {
        const resposta = await cancelarTarefa(tarefaACancelar.id);

        return interpretarResposta(resposta);
    }

    return (
        <section
            className="cartao mt-8"
            aria-labelledby={`titulo-tarefas-${idTalhao}`}
        >
            <h2
                id={`titulo-tarefas-${idTalhao}`}
                className="titulo-seccao"
            >
                Tarefas do talhão
            </h2>

            <p className="mt-2 text-sm text-secundario">
                Consulte as tarefas e acompanhe o trabalho realizado.
            </p>

            {podeGerir && (
                <Link
                    to={`/hortas/${idHorta}/talhoes/${idTalhao}/tarefas/nova`}
                    className="botao-principal mt-6 inline-flex"
                >
                    Criar tarefa
                </Link>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor={`estado-tarefas-${idTalhao}`}
                        className="mb-2 block text-sm"
                    >
                        Estado
                    </label>

                    <select
                        id={`estado-tarefas-${idTalhao}`}
                        value={estado}
                        onChange={(evento) => {
                            setACarregar(true);
                            setEstado(evento.target.value);
                            setPagina(1);
                        }}
                        className={classesInput()}
                    >
                        <option value="TODAS">Todos os estados</option>

                        {Object.entries(estadosTarefa).map(
                            ([valor, apresentacao]) => (
                                <option key={valor} value={valor}>
                                    {apresentacao.texto}
                                </option>
                            ),
                        )}
                    </select>
                </div>

                <div>
                    <label
                        htmlFor={`tipo-tarefas-${idTalhao}`}
                        className="mb-2 block text-sm"
                    >
                        Tipo
                    </label>

                    <select
                        id={`tipo-tarefas-${idTalhao}`}
                        value={tipoTarefa}
                        onChange={(evento) => {
                            setACarregar(true);
                            setTipoTarefa(evento.target.value)
                            setPagina(1);
                        }}
                        className={classesInput()}
                    >
                        <option value="TODAS">Todos os tipos</option>

                        {Object.entries(tiposTarefa).map(
                            ([valor, texto]) => (
                                <option key={valor} value={valor}>
                                    {texto}
                                </option>
                            ),
                        )}
                    </select>
                </div>
            </div>

            <AlertaSucesso>{mensagem}</AlertaSucesso>
            <AlertaErro>{erro}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={recarregar}
                >
                    Tentar novamente
                </button>
            )}

            {aCarregar && (
                <p role="status" className="mt-6 text-sm text-secundario">
                    A carregar as tarefas...
                </p>
            )}

            {!aCarregar && !erro && paginacao && (
                <>
                    {tarefas.length === 0 ? (
                        <p role="status" className="mt-6 text-sm text-secundario">
                            Não existem tarefas para os filtros selecionados.
                        </p>
                    ) : (
                        <div className="mt-6">
                            <TabelaTarefas
                                tarefas={tarefas}
                                mostrarResponsavel
                                obterAcoes={obterAcoes}
                                aoRegistarProgresso={(tarefa) =>
                                    abrirExecucao(tarefa, false)
                                }
                                aoConcluir={(tarefa) =>
                                    abrirExecucao(tarefa, true)
                                }
                                aoCancelar={(tarefa) => {
                                    setMensagem('');
                                    setTarefaACancelar(tarefa);
                                }}
                            />
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-sm text-secundario">
                            {paginacao.total} tarefas · Página{' '}
                            {paginacao.pagina} de {paginacao.totalPaginas}
                        </p>

                        <nav
                            aria-label="Paginação de tarefas"
                            className="flex gap-3"
                        >
                            <button
                                type="button"
                                disabled={pagina <= 1}
                                onClick={() => {
                                    setACarregar(true);
                                    setPagina((valor) => valor - 1);
                                }}
                                className="botao-secundario"
                            >
                                Anterior
                            </button>

                            <button
                                type="button"
                                disabled={pagina >= paginacao.totalPaginas}
                                onClick={() => {
                                    setACarregar(true);
                                    setPagina((valor) => valor + 1);
                                }}
                                className="botao-secundario"
                            >
                                Seguinte
                            </button>
                        </nav>
                    </div>
                </>
            )}

            {/*quando clicamos em Progresso, tarefaEmExecucao deixa de ser null
             e passa a conter a respectiva tarefa*/}
            {tarefaEmExecucao && obterAcoes(tarefaEmExecucao).podeExecutar && (
                <ExecucaoTarefaModal
                    tarefa={tarefaEmExecucao}
                    concluir={concluir}
                    aoFechar={() => setTarefaEmExecucao(null)}
                    aoGuardar={guardarExecucao}
                    aoGuardado={() => {
                        setTarefaEmExecucao(null);
                        setMensagem(
                            concluir
                                ? 'Tarefa concluída com sucesso.'
                                : 'Progresso registado com sucesso.',
                        );
                        recarregar();
                    }}
                />
            )}

            {/*quando clicamos em Cancelar, tarefaACancelar deixa de ser null
             e passa a conter a respectiva tarefa*/}
            {tarefaACancelar && obterAcoes(tarefaACancelar).podeCancelar && (
                <CancelarTarefaModal
                    tarefa={tarefaACancelar}
                    aoFechar={() => setTarefaACancelar(null)}
                    aoGuardar={confirmarCancelamento}
                    aoGuardado={() => {
                        setTarefaACancelar(null);
                        setMensagem('Tarefa cancelada com sucesso.');
                        recarregar();
                    }}
                />
            )}
        </section>
    );
}
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import AppLayout from '../components/layouts/AppLayout.jsx';
import {
    AlertaErro,
    AlertaSucesso,
    classesInput,
} from '../components/gerais/CamposFormulario.jsx';
import TabelaTarefas from '../components/tarefas/TabelaTarefas.jsx';
import ExecucaoTarefaModal from '../components/tarefas/ExecucaoTarefaModal.jsx';
import {
    estadosTarefa,
    tiposTarefa,
} from '../components/tarefas/formatosTarefa.js';
import CabecalhoPagina from '../components/gerais/CabecalhoPagina.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import { listarTarefasDaHorta } from '../services/horta.service.js';
import {
    registarExecucao,
    cancelarTarefa,
} from '../services/tarefa.service.js';
import CancelarTarefaModal from '../components/tarefas/CancelarTarefaModal.jsx';

export default function TarefasHorta() {
    const { idHorta } = useParams();
    const { utilizador, terminarSessao } = useAuth();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const [tarefas, setTarefas] = useState([]);
    const [paginacao, setPaginacao] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const [pagina, setPagina] = useState(1);
    const [estado, setEstado] = useState('TODAS');
    const [tipoTarefa, setTipoTarefa] = useState('TODAS');
    const [mensagem, setMensagem] = useState('');

    const [tarefaEmExecucao, setTarefaEmExecucao] = useState(null);
    const [tarefaACancelar, setTarefaACancelar] = useState(null);
    const [concluir, setConcluir] = useState(false);

    const colaboradorNoContexto =
        !aValidarPapeis &&
        perfilAtual?.papel?.abreviacao === 'COL' &&
        Number(perfilAtual?.horta?.id) === Number(idHorta);

    const podeCriar =
        !aValidarPapeis &&
        (
            perfilAtual?.papel?.abreviacao === 'ADM' ||
            (
                perfilAtual?.papel?.abreviacao === 'GES' &&
                Number(perfilAtual?.horta?.id) === Number(idHorta)
            )
        );

    const titulo = colaboradorNoContexto
        ? 'Minhas tarefas'
        : 'Tarefas comuns';

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setTarefas([]);
            setPaginacao(null);

            try {
                const resposta = await listarTarefasDaHorta(idHorta, {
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
                    throw new Error('A resposta das tarefas é inválida.');
                }

                // Após alterações, a última página pode deixar de existir.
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
                if (aceitarResposta) setACarregar(false);
            }
        }

        carregar();

        // Uma resposta antiga não deve substituir a consulta mais recente.
        return () => {
            aceitarResposta = false;
        };
    }, [
        idHorta,
        pagina,
        estado,
        tipoTarefa,
        tentativa,
        terminarSessao,
    ]);

    function recarregar() {
        setACarregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    function podeExecutar(tarefa) {
        return (
            colaboradorNoContexto &&
            Number(tarefa.zonaComum?.idHorta) === Number(idHorta) &&
            tarefa.atribuidaA === utilizador?.id &&
            (
                tarefa.estado === 'PLANEADA' ||
                tarefa.estado === 'EM_CURSO'
            )
        );
    }

    function podeCancelar(tarefa) {
        // A mesma autorização de contexto usada para criar tarefas.
        return (
            podeCriar &&
            Number(tarefa.zonaComum?.idHorta) === Number(idHorta) &&
            (
                tarefa.estado === 'PLANEADA' ||
                tarefa.estado === 'EM_CURSO'
            )
        );
    }

    function podeEditar(tarefa) {
        return (
            podeCriar &&
            Number(tarefa.zonaComum?.idHorta) === Number(idHorta) &&
            tarefa.estado === 'PLANEADA'
        );
    }

    function abrirExecucao(tarefa, deveConcluir) {
        setMensagem('');
        setConcluir(deveConcluir);
        setTarefaEmExecucao(tarefa);
    }

    async function guardarExecucao(dados) {
        const resposta = await registarExecucao(
            tarefaEmExecucao.id,
            dados,
        );

        if (resposta.status === 401) {
            terminarSessao();
            return {
                mensagem: 'A sessão terminou. Inicie sessão novamente.',
            };
        }

        if (!resposta.ok) {
            return {
                mensagem: resposta.corpo.mensagem ??
                    'Não foi possível registar a execução.',
                erros: resposta.corpo.erros,
            };
        }

        return null;
    }

    async function confirmarCancelamento() {
        const resposta = await cancelarTarefa(tarefaACancelar.id);

        if (resposta.status === 401) {
            terminarSessao();
            return {
                mensagem: 'A sessão terminou. Inicie sessão novamente.',
            };
        }

        if (!resposta.ok) {
            return {
                mensagem: resposta.corpo.mensagem ??
                    'Não foi possível cancelar a tarefa.',
                erros: resposta.corpo.erros,
            };
        }

        return null;
    }

    return (
        <AppLayout caminhoAtual={titulo}>
            <CabecalhoPagina
                titulo={titulo}
                etiqueta={
                    Number(perfilAtual?.horta?.id) === Number(idHorta)
                        ? perfilAtual?.horta?.nome
                        : undefined
                }
                descricao={
                    colaboradorNoContexto
                        ? 'Consulte e acompanhe as tarefas que lhe estão atribuídas nesta horta.'
                        : 'Consulte e acompanhe o trabalho nas zonas comuns desta horta.'
                }
            />

            {podeCriar && (
                <Link
                    to={`/hortas/${idHorta}/tarefas/nova`}
                    className="botao-principal mt-6 inline-flex"
                >
                    Criar tarefa
                </Link>
            )}

            <section className="cartao mt-6">
                <h2 className="titulo-seccao">Filtrar tarefas</h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="estado-tarefas"
                            className="mb-2 block text-sm"
                        >
                            Estado
                        </label>
                        <select
                            id="estado-tarefas"
                            className={classesInput()}
                            value={estado}
                            onChange={(evento) => {
                                setACarregar(true);
                                setEstado(evento.target.value);
                                setPagina(1);
                            }}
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
                            htmlFor="tipo-tarefas"
                            className="mb-2 block text-sm"
                        >
                            Tipo
                        </label>
                        <select
                            id="tipo-tarefas"
                            className={classesInput()}
                            value={tipoTarefa}
                            onChange={(evento) => {
                                setACarregar(true);
                                setTipoTarefa(evento.target.value);
                                setPagina(1);
                            }}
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
            </section>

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
                <p role="status" className="mt-6 text-secundario">
                    A carregar as tarefas...
                </p>
            )}

            {!aCarregar && !erro && paginacao && (
                <section className="cartao mt-6">
                    <h2 className="titulo-seccao">{titulo}</h2>

                    {tarefas.length === 0 ? (
                        <p role="status" className="mt-6 text-secundario">
                            Não existem tarefas para os filtros selecionados.
                        </p>
                    ) : (
                        <div className="mt-6">
                            <TabelaTarefas
                                tarefas={tarefas}
                                mostrarLocal
                                mostrarResponsavel={!colaboradorNoContexto}
                                obterAcoes={(tarefa) => ({
                                    podeExecutar: podeExecutar(tarefa),
                                    podeCancelar: podeCancelar(tarefa),
                                    podeEditar: podeEditar(tarefa),
                                })}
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
                            aria-label="Paginação das tarefas"
                            className="flex gap-3"
                        >
                            <button
                                type="button"
                                className="botao-secundario"
                                disabled={pagina <= 1}
                                onClick={() => {
                                    setACarregar(true);
                                    setPagina((valor) => valor - 1);
                                }}
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                className="botao-secundario"
                                disabled={pagina >= paginacao.totalPaginas}
                                onClick={() => {
                                    setACarregar(true);
                                    setPagina((valor) => valor + 1);
                                }}
                            >
                                Seguinte
                            </button>
                        </nav>
                    </div>
                </section>
            )}

            {tarefaEmExecucao && podeExecutar(tarefaEmExecucao) && (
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

            {tarefaACancelar && podeCancelar(tarefaACancelar) && (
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
        </AppLayout>
    );
}
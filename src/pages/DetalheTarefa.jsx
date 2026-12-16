import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import {
    AlertaErro,
    AlertaSucesso,
} from "../components/gerais/CamposFormulario.jsx";

import CartaoDetalheTarefa from "../components/tarefas/CartaoDetalheTarefa.jsx";
import RegistoExecucao from "../components/tarefas/RegistosExecucao.jsx";
import MenuAcoesTarefa from "../components/tarefas/MenuAcoesTarefa.jsx";
import ExecucaoTarefaModal from "../components/tarefas/ExecucaoTarefaModal.jsx";
import CancelarTarefaModal from "../components/tarefas/CancelarTarefaModal.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import {
    obterTarefa,
    registarExecucao,
    cancelarTarefa,
} from "../services/tarefa.service.js";

export default function DetalheTarefa() {
    const navigate = useNavigate();
    const location = useLocation();

    const { idTarefa } = useParams();
    const { utilizador, terminarSessao } = useAuth();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const [tarefa, setTarefa] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);
    const [mensagem, setMensagem] = useState('');

    const [aRegistar, setARegistar] = useState(false);
    const [concluir, setConcluir] = useState(false);
    const [aCancelar, setACancelar] = useState(false);

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setTarefa(null);

            try {
                const resposta = await obterTarefa(idTarefa);

                if (!aceitarResposta) return;

                if (resposta.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!resposta.ok) {
                    throw new Error(
                        resposta.corpo.mensagem ??
                        'Não foi possível consultar a tarefa.',
                    );
                }

                const dados = resposta.corpo.dados?.tarefa;

                if (!dados) throw new Error('A resposta da tarefa é inválida.');

                setTarefa(dados);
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

        return () => {
            aceitarResposta = false;
        };
    }, [idTarefa, tentativa, terminarSessao]);

    const talhao = tarefa?.talhao;

    const zonaComum = tarefa?.zonaComum;

    // A consulta pode ser permitida noutro contexto,
    // mas as ações são apresentadas no perfil correspondente.
    const colaboradorNoContexto =
        !aValidarPapeis &&
        Boolean(zonaComum) &&
        perfilAtual?.papel?.abreviacao === 'COL' &&
        Number(perfilAtual?.horta?.id) === Number(zonaComum?.idHorta) &&
        tarefa?.atribuidaA === utilizador?.id;

    const gestorZonaNoContexto =
        !aValidarPapeis &&
        Boolean(zonaComum) &&
        (
            perfilAtual?.papel?.abreviacao === 'ADM' ||
            (
                perfilAtual?.papel?.abreviacao === 'GES' &&
                Number(perfilAtual?.horta?.id) ===
                Number(zonaComum?.idHorta)
            )
        );

    //a atribuição é do próprio UT e está no contexto correto?
    const propriaNoContexto =
        !aValidarPapeis &&
        Boolean(talhao) &&
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === Number(talhao?.idHorta) &&
        tarefa?.criadaPor === utilizador?.id;

    const emAberto =
        tarefa?.estado === 'PLANEADA' ||
        tarefa?.estado === 'EM_CURSO';

    // Apresenta execução/cancelamento apenas em aberto e edição
    // apenas planeada. O backend confirma novamente a identidade,
    // o vínculo e o estado no momento de cada operação.
    const podeExecutar =
        (propriaNoContexto || colaboradorNoContexto) && emAberto;

    // O UT cancela as próprias tarefas; a gestão cancela as tarefas comuns.
    const podeCancelar =
        (propriaNoContexto || gestorZonaNoContexto) && emAberto;

    const podeEditar =
        (propriaNoContexto || gestorZonaNoContexto) &&
        tarefa?.estado === 'PLANEADA';

    function recarregar() {
        setACarregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    function abrirExecução(deveConcluir) {
        setMensagem('');
        //decide se o modal vai ser de progresso ou de conclusão:
        setConcluir(deveConcluir);
        setARegistar(true);
    }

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
        const resposta = await registarExecucao(tarefa.id, dados);
        return interpretarResposta(resposta);
    }

    async function confirmarCancelamento() {
        const resposta = await cancelarTarefa(tarefa.id);
        return interpretarResposta(resposta);
    }

    return (
        <AppLayout caminhoAtual="Detalhes da tarefa">
            {talhao && (
                <Link
                    to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
                    className="font-semibold text-principal hover:underline"
                >
                    ← Voltar ao talhão
                </Link>
            )}

            {zonaComum && (
                <Link
                    to={`/hortas/${zonaComum.idHorta}/tarefas`}
                    className="font-semibold text-principal hover:underline"
                >
                    ← Voltar às tarefas
                </Link>
            )}

            <h1 className="titulo-pagina mt-6">
                Detalhes da tarefa
            </h1>

            {aCarregar && (
                <p role="status" className="mt-6 text-secundario">
                    A carregar tarefa...
                </p>
            )}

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

            {!aCarregar && !erro && tarefa && (
                <>
                    <AlertaSucesso>{mensagem || location.state?.mensagem}</AlertaSucesso>

                    <CartaoDetalheTarefa tarefa={tarefa} />

                    {(podeExecutar || podeCancelar) && (
                        <div className="mt-6 flex justify-end">
                            <MenuAcoesTarefa
                                aoRegistarProgresso={
                                    podeExecutar
                                        ? () => abrirExecução(false)
                                        : undefined
                                }
                                aoConcluir={
                                    podeExecutar
                                        ? () => abrirExecução(true)
                                        : undefined
                                }
                                aoCancelar={
                                    podeCancelar
                                        ? () => {
                                            setMensagem('');
                                            setACancelar(true);
                                        }
                                        : undefined
                                }
                                aoEditar={
                                    podeEditar
                                        ? () => navigate(`/tarefas/${tarefa.id}/editar`)
                                        : undefined
                                }
                            />
                        </div>
                    )}

                    <RegistoExecucao
                        execucoes={tarefa.execucoes ?? []}
                        canceladaEm={tarefa.canceladaEm}
                    />
                </>
            )}

            {aRegistar && podeExecutar && (
                <ExecucaoTarefaModal
                    tarefa={tarefa}
                    concluir={concluir}
                    aoFechar={() => setARegistar(false)}
                    aoGuardar={guardarExecucao}
                    aoGuardado={() => {
                        setARegistar(false);
                        setMensagem(
                            concluir
                                ? 'Tarefa concluída com sucesso.'
                                : 'Progresso registado com sucesso.',
                        );
                        //recarrega os dados da página com a informação atualizada
                        recarregar();
                    }}
                />
            )}

            {aCancelar && podeCancelar && (
                <CancelarTarefaModal
                    tarefa={tarefa}
                    aoFechar={() => setACancelar(false)}
                    aoGuardar={confirmarCancelamento}
                    aoGuardado={() => {
                        setACancelar(false);
                        setMensagem('Tarefa cancelada com sucesso.');
                        recarregar();
                    }}
                />
            )}
        </AppLayout>
    );
}
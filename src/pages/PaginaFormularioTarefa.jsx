import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import {
    AlertaErro,
} from "../components/gerais/CamposFormulario.jsx";
import FormularioTarefa from "../components/tarefas/FormularioTarefa.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";

import {
    obterTalhao
} from "../services/talhao.service.js";
import {
    obterTarefa,
    criarTarefa,
    editarTarefa,
} from "../services/tarefa.service.js";
import {
    dataTarefaParaApi,
    dataTarefaParaInput,
} from "../components/tarefas/formatosTarefa.js";

const valoresIniciais = {
    tipoTarefa: '',
    descricao: '',
    dataAgendada: '',
};

export default function PaginaFormularioTarefa() {
    const { idHorta, idTalhao, idTarefa } = useParams();
    const emEdicao = Boolean(idTarefa);

    const navigate = useNavigate();
    const { utilizador, terminarSessao } = useAuth();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const [talhao, setTalhao] = useState(null);
    const [tarefa, setTarefa] = useState(null);
    const [valores, setValores] = useState(valoresIniciais);
    
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const [aEnviar, setAEnviar] = useState(false);
    const [erroEnvio, setErroEnvio] = useState('');
    const [erros, setErros] = useState({});

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setErroEnvio('');
            setErros({});
            setTalhao(null);
            setTarefa(null);
            setValores(valoresIniciais);

            try {
                let existente = null;
                let idTalhaoConsulta = idTalhao;

                if (emEdicao) {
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

                    existente = resposta.corpo.dados?.tarefa;

                    if (!existente?.talhao) {
                        throw new Error(
                            'A resposta da tarefa de talhão é inválida.',
                        );
                    }

                    idTalhaoConsulta = existente.talhao.id;
                }

                const resposta = await obterTalhao(idTalhaoConsulta);

                if (!aceitarResposta) return;

                if (resposta.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!resposta.ok) {
                    throw new Error(
                        resposta.corpo.mensagem ??
                        'Não foi possível consultar o talhão.',
                    );
                }

                const dadosTalhao = resposta.corpo.dados;

                if (!dadosTalhao?.id) throw new Error('A resposta do talhão é inválida.');

                if (!emEdicao && Number(dadosTalhao.idHorta) !== Number(idHorta)) {
                    throw new Error('O talhão não pertence à horta indicada.');
                }

                setTalhao(dadosTalhao);
                setTarefa(existente);

                if(existente) {
                    setValores({
                        tipoTarefa: existente.tipoTarefa,
                        descricao: existente.descricao ?? '',
                        dataAgendada: dataTarefaParaInput(existente.dataAgendada),
                    });
                }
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

        return () => aceitarResposta = false;
    }, [idHorta, idTalhao, idTarefa, emEdicao, tentativa, terminarSessao]);

    const contextoCorreto =
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === Number(talhao?.idHorta);

    let impedimento = '';

    if (talhao && !aValidarPapeis) {
        if (!contextoCorreto) {
            impedimento = 'O perfil selecionado não pode gerir esta tarefa.';
        } else if (talhao.estado === 'ARQUIVADO') {
            impedimento = 'Não é possível gerir tarefas de um talhão arquivado.';
        } else if (talhao.canteiros === undefined) {
            impedimento = 'Precisa de uma atribuição em vigor neste talhão.';
        } else if (emEdicao && tarefa?.criadaPor !== utilizador?.id) {
            //nesta fase do projeto, apenas o UT que criou a tarefa pode editá-la
            impedimento = 'Só pode editar as tarefas que criou.';
        } else if (emEdicao && tarefa?.estado !== 'PLANEADA') {
            impedimento = 'Só é possível editar tarefas ainda planeadas.';
        }
    }

    const destinoVoltar = emEdicao
        ? `/tarefas/${idTarefa}`
        : talhao
            ? `/hortas/${talhao.idHorta}/talhoes/${talhao.id}`
            : `/hortas/${idHorta}/talhoes/${idTalhao}`;

    function mudar(alteracoes) {
        setValores((anteriores) => ({
            ...anteriores,
            ...alteracoes,
        }));

        setErroEnvio('');
        setErros({});
    }

    async function guardar() {
        if (
            aEnviar ||
            aCarregar||
            aValidarPapeis ||
            impedimento ||
            !talhao
        ) return;

        setErroEnvio('');
        setErros({});

        if (
            !valores.dataAgendada ||
            //.getTime() devolve a data em milissegundos
            Number.isNaN(new Date(valores.dataAgendada).getTime())
        ) {
            setErros({
                dataAgendada: ['Indique uma data e hora válidas.'],
            });
            return;
        }

        setAEnviar(true);

        try {
            const dados = {
                tipoTarefa: valores.tipoTarefa,
                descricao: valores.descricao.trim() || null,
                dataAgendada: dataTarefaParaApi(valores.dataAgendada),
            };

            const resposta = emEdicao
                ? await editarTarefa(idTarefa, dados)
                : await criarTarefa(talhao.id, dados);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                const errosCampos = resposta.corpo.erros ?? {};
                setErros(errosCampos);

                if (
                    resposta.corpo.mensagem ||
                    Object.keys(errosCampos).length === 0
                ) {
                    setErroEnvio(
                        resposta.corpo.mensagem ??
                        'Não foi possível guardar a tarefa.',
                    );
                }

                return;
            }

            const guardada = resposta.corpo.dados?.tarefa;

            if (!guardada?.id) {
                setErroEnvio('A resposta da tarefa é inválida.');
                return;
            }

            navigate(`/tarefas/${guardada.id}`, {
                replace: true,
                state: {
                    mensagem: emEdicao
                        ? 'Tarefa atualizada com sucesso.'
                        : 'Tarefa criada com sucesso.',
                },
            });
        } catch {
            setErroEnvio('Não foi possível ligar ao servidor.');
        } finally {
            setAEnviar(false);
        }
    }

    return(
        <AppLayout
            caminhoAtual={emEdicao ? 'Editar tarefa' : 'Criar tarefa'}
        >
            <Link
                to={destinoVoltar}
                className="font-semibold text-principal hover:underline"
            >
                {emEdicao ? '← Voltar à tarefa' : '← Voltar ao talhão'}
            </Link>

            <h1 className="titulo-pagina mt-6">
                {emEdicao ? 'Editar tarefa' : 'Criar tarefa'}
            </h1>

            {talhao && (
                <p className="mt-2 text-secundario">
                    {talhao.nome}
                </p>
            )}

            {(aCarregar || aValidarPapeis) && (
                <p role="status" className="mt-6 text-secundario">
                    A carregar...
                </p>
            )}

            <AlertaErro>{erro || impedimento}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={() => setTentativa((valor) => valor + 1)}
                >
                    Tentar novamente
                </button>
            )}

            {!aCarregar &&
                !aValidarPapeis &&
                !erro &&
                !impedimento &&
                talhao && (
                    <FormularioTarefa
                        valores={valores}
                        aoMudar={mudar}
                        aoGuardar={guardar}
                        aoCancelar={() => navigate(destinoVoltar)}
                        aEnviar={aEnviar}
                        erros={erros}
                        erro={erroEnvio}
                        textoGuardar={
                            emEdicao
                                ? 'Guardar alterações'
                                : 'Criar tarefa'
                        }
                    />
                )}
        </AppLayout>
    );
}
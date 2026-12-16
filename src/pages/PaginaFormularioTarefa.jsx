import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import {
    AlertaErro,
    Campo,
    classesInput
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
    criarTarefaZonaComum,
} from "../services/tarefa.service.js";
import { listarZonas } from '../services/espacos.service.js';
import {
    listarColaboradoresParaTarefas,
} from '../services/horta.service.js';

import {
    dataTarefaParaApi,
    dataTarefaParaInput,
} from "../components/tarefas/formatosTarefa.js";

const valoresIniciais = {
    tipoTarefa: '',
    descricao: '',
    dataAgendada: '',
    idZona: '',
    atribuidaA: '',
};

export default function PaginaFormularioTarefa() {
    const { idHorta, idTalhao, idTarefa } = useParams();
    const emEdicao = Boolean(idTarefa);

    const criacaoZonaComum = !emEdicao && !idTalhao;

    const navigate = useNavigate();
    const { utilizador, terminarSessao } = useAuth();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const [talhao, setTalhao] = useState(null);
    const [tarefa, setTarefa] = useState(null);
    const [zonas, setZonas] = useState([]);
    const [colaboradores, setColaboradores] = useState([]);
    const [valores, setValores] = useState(valoresIniciais);

    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const [aEnviar, setAEnviar] = useState(false);
    const [erroEnvio, setErroEnvio] = useState('');
    const [erros, setErros] = useState({});

    // Na edição, consulta primeiro a tarefa para conhecer o âmbito.
    // Só depois carrega o talhão ou as opções da horta correspondente.
    const emZonaComum =
        criacaoZonaComum || Boolean(tarefa?.zonaComum);

    const idHortaFormulario =
        tarefa?.zonaComum?.idHorta ?? idHorta;

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setErroEnvio('');
            setErros({});
            setTalhao(null);
            setTarefa(null);
            setZonas([]);
            setColaboradores([]);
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

                    if (!existente?.talhao && !existente?.zonaComum) {
                        throw new Error('A resposta da tarefa é inválida.');
                    }

                    setTarefa(existente);

                    setValores({
                        ...valoresIniciais,
                        tipoTarefa: existente.tipoTarefa,
                        descricao: existente.descricao ?? '',
                        dataAgendada: dataTarefaParaInput(existente.dataAgendada),
                        idZona: existente.idZonaComum
                            ? String(existente.idZonaComum)
                            : '',
                        atribuidaA: existente.atribuidaA
                            ? String(existente.atribuidaA)
                            : '',
                    });

                    idTalhaoConsulta = existente.talhao?.id;
                }

                if (criacaoZonaComum || existente?.zonaComum) {
                    const idHortaConsulta =
                        existente?.zonaComum?.idHorta ?? idHorta;

                    const [respostaZonas, respostaColaboradores] = await Promise.all([
                        listarZonas(idHortaConsulta, { estado: 'ATIVAS' }),
                        listarColaboradoresParaTarefas(idHortaConsulta),
                    ]);

                    if (!aceitarResposta) return;

                    if (
                        respostaZonas.status === 401 ||
                        respostaColaboradores.status === 401
                    ) {
                        terminarSessao();
                        return;
                    }

                    if (!respostaZonas.ok) {
                        throw new Error(
                            respostaZonas.corpo.mensagem ??
                            'Não foi possível consultar as zonas comuns.',
                        );
                    }

                    if (!respostaColaboradores.ok) {
                        throw new Error(
                            respostaColaboradores.corpo.mensagem ??
                            'Não foi possível consultar os Colaboradores.',
                        );
                    }

                    const listaZonas = respostaZonas.corpo.dados?.zonas;
                    const listaColaboradores =
                        respostaColaboradores.corpo.dados?.colaboradores;

                    if (
                        !Array.isArray(listaZonas) ||
                        !Array.isArray(listaColaboradores)
                    ) {
                        throw new Error('A resposta das opções da tarefa é inválida.');
                    }

                    setZonas(listaZonas);
                    setColaboradores(listaColaboradores);
                    return;
                }

                // O restante percurso continua a consultar o talhão do UT.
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

                if (!dadosTalhao?.id) {
                    throw new Error('A resposta do talhão é inválida.');
                }

                if (!emEdicao && Number(dadosTalhao.idHorta) !== Number(idHorta)) {
                    throw new Error('O talhão não pertence à horta indicada.');
                }

                setTalhao(dadosTalhao);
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
    }, [idHorta, idTalhao, idTarefa, emEdicao, criacaoZonaComum, tentativa, terminarSessao]);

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

    if (emZonaComum && !aValidarPapeis) {
        const abreviacao = perfilAtual?.papel?.abreviacao;

        const contextoGestao =
            abreviacao === 'ADM' ||
            (
                abreviacao === 'GES' &&
                Number(perfilAtual?.horta?.id) === Number(idHortaFormulario)
            );

        if (!contextoGestao) {
            impedimento = 'O perfil selecionado não pode gerir esta tarefa.';
        } else if (!aCarregar && !erro && zonas.length === 0) {
            impedimento = 'Precisa de uma zona comum ativa para criar uma tarefa.';
        } else if (!aCarregar && !erro && colaboradores.length === 0) {
            impedimento = 'Não existem Colaboradores disponíveis nesta horta.';
        } else if (emEdicao && tarefa?.estado !== 'PLANEADA') {
            impedimento = 'Só é possível editar tarefas ainda planeadas.';
        }
    }

    const destinoVoltar = emEdicao
        ? `/tarefas/${idTarefa}`
        : emZonaComum
            ? `/hortas/${idHortaFormulario}/tarefas`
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
            aCarregar ||
            aValidarPapeis ||
            impedimento ||
            (!emZonaComum && !talhao)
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

        if (emZonaComum) {
            const errosCampos = {};

            // Os selects guardam texto; confirma que a opção pertence à lista carregada.
            if (!zonas.some((zona) => zona.id === Number(valores.idZona))) {
                errosCampos.idZona = ['Selecione uma zona comum ativa.'];
            }

            if (
                !colaboradores.some(
                    (colaborador) => colaborador.id === Number(valores.atribuidaA),
                )
            ) {
                errosCampos.atribuidaA = ['Selecione um Colaborador disponível.'];
            }

            if (!valores.descricao.trim()) {
                errosCampos.descricao = ['Descreva o trabalho a realizar.'];
            }

            if (Object.keys(errosCampos).length > 0) {
                setErros(errosCampos);
                return;
            }
        }

        setAEnviar(true);

        try {
            const dados = {
                tipoTarefa: valores.tipoTarefa,
                descricao: valores.descricao.trim() || null,
                dataAgendada: dataTarefaParaApi(valores.dataAgendada),
                ...(emZonaComum
                    ? {
                        atribuidaA: Number(valores.atribuidaA),
                        ...(emEdicao
                            ? { idZonaComum: Number(valores.idZona) }
                            : {}),
                    }
                    : {}),
            };

            // A edição usa sempre o PUT, independentemente do âmbito.
            const resposta = emEdicao
                ? await editarTarefa(idTarefa, dados)
                : emZonaComum
                    ? await criarTarefaZonaComum(
                        idHortaFormulario,
                        Number(valores.idZona),
                        dados,
                    )
                    : await criarTarefa(talhao.id, dados);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                const errosCampos = resposta.corpo.erros ?? {};
                setErros({
                    ...errosCampos,
                    // O formulário usa idZona; o PUT recebe idZonaComum.
                    ...(errosCampos.idZonaComum
                        ? { idZona: errosCampos.idZonaComum }
                        : {}),
                });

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

    return (
        <AppLayout
            caminhoAtual={emEdicao ? 'Editar tarefa' : 'Criar tarefa'}
        >
            <Link
                to={destinoVoltar}
                className="font-semibold text-principal hover:underline"
            >
                {emEdicao
                    ? '← Voltar à tarefa'
                    : emZonaComum
                        ? '← Voltar às tarefas'
                        : '← Voltar ao talhão'}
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
                (emZonaComum || talhao) && (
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
                        descricaoObrigatoria={emZonaComum}
                    >
                        {emZonaComum && (
                            <div className="grid gap-5 md:grid-cols-2">
                                <Campo
                                    id="tarefa-zona"
                                    label="Zona comum *"
                                    erro={erros.idZona}
                                >
                                    <select
                                        id="tarefa-zona"
                                        required
                                        value={valores.idZona}
                                        onChange={(evento) =>
                                            mudar({ idZona: evento.target.value })
                                        }
                                        className={classesInput(erros.idZona)}
                                        aria-invalid={Boolean(erros.idZona?.length)}
                                        aria-describedby={
                                            erros.idZona?.length
                                                ? 'tarefa-zona-erro'
                                                : undefined
                                        }
                                    >
                                        <option value="">Selecionar zona comum</option>
                                        {emEdicao &&
                                            valores.idZona &&
                                            !zonas.some((zona) => zona.id === Number(valores.idZona)) && (
                                                <option value={valores.idZona} disabled>
                                                    {tarefa?.zonaComum?.nome ?? 'Zona anterior'} — indisponível
                                                </option>
                                            )}
                                        {zonas.map((zona) => (
                                            <option key={zona.id} value={zona.id}>
                                                {zona.nome}
                                            </option>
                                        ))}
                                    </select>
                                </Campo>

                                <Campo
                                    id="tarefa-responsavel"
                                    label="Responsável *"
                                    erro={erros.atribuidaA}
                                >
                                    <select
                                        id="tarefa-responsavel"
                                        required
                                        value={valores.atribuidaA}
                                        onChange={(evento) =>
                                            mudar({ atribuidaA: evento.target.value })
                                        }
                                        className={classesInput(erros.atribuidaA)}
                                        aria-invalid={Boolean(erros.atribuidaA?.length)}
                                        aria-describedby={
                                            erros.atribuidaA?.length
                                                ? 'tarefa-responsavel-erro'
                                                : undefined
                                        }
                                    >
                                        <option value="">Selecionar Colaborador</option>
                                        {emEdicao &&
                                            valores.atribuidaA &&
                                            !colaboradores.some(
                                                (colaborador) => colaborador.id === Number(valores.atribuidaA),
                                            ) && (
                                                <option value={valores.atribuidaA} disabled>
                                                    {tarefa?.responsavel?.nomeCompleto ?? 'Responsável anterior'} — indisponível
                                                </option>
                                            )}
                                        {colaboradores.map((colaborador) => (
                                            <option
                                                key={colaborador.id}
                                                value={colaborador.id}
                                            >
                                                {colaborador.nomeCompleto}
                                            </option>
                                        ))}
                                    </select>
                                </Campo>
                            </div>
                        )}
                    </FormularioTarefa>
                )}
        </AppLayout>
    );
}
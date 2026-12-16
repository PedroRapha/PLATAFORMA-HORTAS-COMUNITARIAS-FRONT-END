import { useEffect, useRef, useState } from "react";

import CalendarioIntervalo from "../gerais/CalendarioIntervalo.jsx";

import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx";

import {
    listarCandidaturasElegiveis,
    listarAtribuicoesDoTalhao,
    criarAtribuicao,
    atualizarAtribuicao,
    listarTalhoesDisponiveis,
} from "../../services/atribuicao.service.js";

import {
    listarIndisponibilidadesDeTalhoes,
} from "../../services/indisponibilidade.service.js";

import {
    criarPeriodosImpedidos,
    existeConflitoNoPeriodo,
} from "../../utils/periodosAtribuicao.js"

const obterHoje = () =>
    new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Lisbon',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());

export default function AtribuirTalhaoModal({
    talhao = null,
    candidatura = null,
    idHorta,
    atribuicao = null,
    aoFechar,
    aoGuardar,
    aoSessaoExpirada,
}) {
    const dialogo = useRef(null);
    // A ref bloqueia imediatamente outro envio e o fecho durante o pedido.
    // O estado aGuardar atualiza o ecrã para desativar os controlos
    // e indicar que a operação está em curso.
    const aEnviar = useRef(false);

    const idAtribuicao = atribuicao?.id;
    const emEdicao = atribuicao !== null;

    //identifica se o modal foi aberto à partir da página de candidaturas ou da página de talhões
    const aPartirDaCandidatura = candidatura !== null;
    const idHortaConsulta = talhao?.idHorta ?? idHorta;
    //se o modal foi aberto da página do talhão, não vai poder mudar o talhão no formulário:
    const idTalhaoFixo = talhao?.id;
    const diasPousio = talhao?.diasPousio;

    const inicioOriginal = atribuicao?.dataInicio.slice(0, 10) ?? '';
    const hoje = obterHoje();
    const inicioFixo = emEdicao && inicioOriginal <= hoje;

    const [candidaturas, setCandidaturas] = useState([]);
    const [idCandidatura, setIdCandidatura] = useState('');
    const [inicio, setInicio] = useState(inicioOriginal);
    const [fim, setFim] = useState(atribuicao?.dataFim.slice(0, 10) ?? '');
    const [periodosImpedidos, setPeriodosImpedidos] = useState([]);
    const [idTalhaoSelecionado, setIdTalhaoSelecionado] = useState('');
    const [resultadoTalhoes, setResultadoTalhoes] = useState(null);

    const [aCarregar, setACarregar] = useState(!aPartirDaCandidatura);
    const [aGuardar, setAGuardar] = useState(false);
    const [erroConsulta, setErroConsulta] = useState('');
    const [erroAcao, setErroAcao] = useState('');
    const [erros, setErros] = useState({});
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        const elemento = dialogo.current;
        const overflowAnterior = document.body.style.overflow;

        elemento.showModal();
        document.body.style.overflow = 'hidden';

        return () => {
            if (elemento.open) elemento.close();

            document.body.style.overflow = overflowAnterior;
        };
    }, []);

    useEffect(() => {
        //efeito para quando abrir o modal a partir da pagina de detalhes do talhão
        //se estiver abrindo o modal desde a página de candidatura, não preciso encontrar candidaturas
        if (aPartirDaCandidatura) return;

        let aceitarResposta = true;

        //preciso dos dados do talhao em questão
        async function carregarDadosDoTalhao() {
            setACarregar(true);
            setErroConsulta('');

            try {
                //para consultar as candidaturas elegíveis e os períodos de disponibilidade do talhão em questão
                const respostas = await Promise.all([
                    emEdicao
                        ? Promise.resolve(null)
                        : listarCandidaturasElegiveis(idHortaConsulta),
                    listarAtribuicoesDoTalhao(idTalhaoFixo),
                    listarIndisponibilidadesDeTalhoes(),
                ]);

                if (!aceitarResposta) return;

                if (respostas.some((resposta) => resposta?.status === 401)) {
                    aoSessaoExpirada();
                    return;
                }

                const falha = respostas.find((resposta) => resposta && !resposta.ok);

                if (falha) {
                    throw new Error(
                        falha.corpo.mensagem ??
                        'Não foi possível consultar os dados da atribuição.',
                    );
                }

                const [
                    respostaCandidaturas,
                    respostaAtribuicoes,
                    respostaIndisponibilidades,
                ] = respostas;

                const listaCandidaturas = emEdicao
                    ? []
                    : respostaCandidaturas.corpo.dados?.candidaturas;
                const listaAtribuicoes = respostaAtribuicoes.corpo.dados?.atribuicoes;
                const listaIndisponibilidades = respostaIndisponibilidades.corpo.dados;

                if (
                    !Array.isArray(listaCandidaturas) ||
                    !Array.isArray(listaAtribuicoes) ||
                    !Array.isArray(listaIndisponibilidades)
                ) {
                    throw new Error('A resposta dos dados da atribuição é inválida.');
                }

                const indisponibilidadesDoTalhao = listaIndisponibilidades.filter(
                    (item) => Number(item.idTalhao) === Number(idTalhaoFixo),
                );

                setCandidaturas(listaCandidaturas);

                setPeriodosImpedidos(
                    criarPeriodosImpedidos(
                        listaAtribuicoes.filter((item) => item.id !== idAtribuicao), //na edição, ignora a própria atribuição nos impedimentos
                        indisponibilidadesDoTalhao,
                        Number(diasPousio ?? 0),
                    ),
                );
            } catch (erro) {
                if (aceitarResposta) {
                    setErroConsulta(erro.message ?? 'Não foi possível ligar ao servidor.');
                }
            } finally {
                if (aceitarResposta) setACarregar(false);
            }
        }

        carregarDadosDoTalhao();

        return () => {
            aceitarResposta = false;
        };
    }, [aPartirDaCandidatura, emEdicao, idAtribuicao, idHortaConsulta, idTalhaoFixo, diasPousio, tentativa, aoSessaoExpirada]);

    useEffect(() => {
        //este efeito é só para quando abre a partir da página de detalhes de candidatura
        if (!aPartirDaCandidatura || !inicio || !fim) return;

        let aceitarResposta = true;

        //busca os talhões disponíveis na horta para a qual se candidatou o candidato
        async function carregarTalhoesDisponiveis() {
            try {
                const { ok, status, corpo } = await listarTalhoesDisponiveis(
                    idHortaConsulta,
                    inicio,
                    fim,
                );

                if (!aceitarResposta) return;

                if (status === 401) {
                    aoSessaoExpirada();
                    return;
                }

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível consultar os talhões.');
                }

                const lista = corpo.dados?.talhoes;

                if (!Array.isArray(lista)) {
                    throw new Error('A resposta dos talhões disponíveis é inválida.');
                }

                setResultadoTalhoes({ lista, erro: '' });
            } catch (erro) {
                if (aceitarResposta) {
                    setResultadoTalhoes({
                        lista: [],
                        erro: erro.message ?? 'Não foi possível ligar ao servidor.',
                    });
                }
            }
        }

        carregarTalhoesDisponiveis();

        return () => {
            aceitarResposta = false;
        };
        //se as datas mudam, é preciso consultar novamente a disponibilidade
    }, [aPartirDaCandidatura, idHortaConsulta, inicio, fim, tentativa, aoSessaoExpirada]);

    function fechar() {
        if (aEnviar.current) return;

        aoFechar();
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (aEnviar.current) return;

        setErroAcao('');
        setErros({});

        const idCandidaturaFinal = aPartirDaCandidatura
            ? candidatura.id
            : Number(idCandidatura);

        const idTalhaoFinal = aPartirDaCandidatura
            ? Number(idTalhaoSelecionado)
            : idTalhaoFixo;

        if (!inicio || !fim || (!emEdicao && (!idCandidaturaFinal || !idTalhaoFinal))) {
            setErroAcao(
                aPartirDaCandidatura
                    ? 'Selecione o período completo e um talhão disponível.'
                    : emEdicao
                        ? 'Selecione um período completo.'
                        : 'Selecione o candidato e um período completo.'
            );

            return;
        }

        const hojeAoGuardar = obterHoje();

        if (inicioFixo && inicio !== inicioOriginal) {
            setErroAcao('O início de uma atribuição em vigor não pode ser alterado.');
            return;
        }

        if ((!inicioFixo && inicio < hojeAoGuardar) || fim < hojeAoGuardar) {
            setErroAcao('Selecione datas a partir de hoje.');
            return;
        }

        if (
            inicio > fim ||
            existeConflitoNoPeriodo(inicio, fim, periodosImpedidos)
        ) {
            setErroAcao('O período selecionado atravessa uma ocupação, ou um período de indisponibilidade ou de descanso do solo.');
            return;
        }

        aEnviar.current = true;
        setAGuardar(true);

        let atribuicaoCriada = null;

        try {
            const periodo = {
                dataInicio: inicio,
                dataFim: fim,
            };

            const { ok, status, corpo } = emEdicao
                ? await atualizarAtribuicao(idAtribuicao, periodo)
                : await criarAtribuicao({
                    ...periodo,
                    idCandidatura: idCandidaturaFinal,
                    idTalhao: idTalhaoFinal,
                });

            if (status === 401) {
                aoSessaoExpirada();
                return;
            }

            if (!ok) {
                setErros(corpo.erros ?? {});
                setErroAcao(corpo.mensagem ?? 'Não foi possível registar a atribuição. Verifique os campos.');
                return;
            }

            atribuicaoCriada = corpo.dados.atribuicao;
        } catch {
            setErroAcao('Não foi possível ligar ao servidor.');
        } finally {
            aEnviar.current = false;
            setAGuardar(false);
        }

        if (atribuicaoCriada) aoGuardar(atribuicaoCriada);
    }

    const erroPeriodo = erros.dataInicio?.[0] ?? erros.dataFim?.[0];

    return (
        <dialog
            ref={dialogo}
            aria-labelledby="titulo-atribuir-talhao"
            onCancel={(evento) => {
                evento.preventDefault();
                fechar();
            }}
            className="
                fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-cartao
                border border-contorno bg-superficie p-6 text-texto shadow-xl backdrop:bg-sobreposicao/30
            "
        >
            <h2 id="titulo-atribuir-talhao" className="titulo-seccao">
                {aPartirDaCandidatura
                    ? 'Atribuir talhão'
                    : emEdicao
                        ? 'Editar datas de atribuição'
                        : `Atribuir ${talhao.nome}`}
            </h2>

            <p className="mt-2 text-sm text-secundario">
                {aPartirDaCandidatura
                    ? 'Selecione o período de utilização e escolha um talhão disponível.'
                    : emEdicao
                        ? 'Altere o período de utilização.'
                        : 'Selecione uma candidatura aprovada e o período de utilização.'}
            </p>

            {aCarregar ? (
                <p className="mt-6" role="status">
                    A carregar candidatos...
                </p>
            ) : erroConsulta ? (
                <>
                    <AlertaErro>{erroConsulta}</AlertaErro>

                    <button
                        type="button"
                        className="botao-secundario mt-4"
                        onClick={() => setTentativa((valor) => valor + 1)}
                    >
                        Tentar novamente
                    </button>
                </>
            ) : !emEdicao && !aPartirDaCandidatura && candidaturas.length === 0 ? (
                <p className="mt-6 text-secundario">
                    Não existem candidaturas elegíveis para esta atribuição.
                </p>
            ) : (
                <form onSubmit={guardar} className="mt-6 space-y-6">
                    <p className="text-apoio text-secundario">
                        Os campos com * são obrigatórios.
                    </p>

                    {aPartirDaCandidatura ? (
                        <p className="text-sm">
                            Candidato: {candidatura.candidato.nomeCompleto}
                        </p>
                    ) : emEdicao ? (
                        <p className="text-sm">
                            Utilizador: {atribuicao.utilizador.nomeCompleto}
                        </p>
                    ) : (
                        <Campo
                            id="candidato-atribuicao"
                            label="Candidato *"
                            erro={erros.idCandidatura}
                        >
                            <select
                                id="candidato-atribuicao"
                                value={idCandidatura}
                                onChange={(evento) => setIdCandidatura(evento.target.value)}
                                disabled={aGuardar}
                                required
                                className={classesInput(erros.idCandidatura)}
                                aria-invalid={Boolean(erros.idCandidatura)}
                                aria-describedby={
                                    erros.idCandidatura
                                        ? 'candidato-atribuicao-erro'
                                        : undefined
                                }
                            >
                                <option value="">Selecione um candidato</option>

                                {candidaturas.map((candidatura) => (
                                    <option key={candidatura.id} value={candidatura.id}>
                                        {candidatura.candidato.nomeCompleto}
                                        {' - '}
                                        {candidatura.candidato.email}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                    )}

                    <CalendarioIntervalo
                        inicio={inicio}
                        fim={fim}
                        hoje={hoje}
                        dataMinima={hoje}
                        inicioFixo={inicioFixo}
                        nomePeriodo="utilização"
                        periodosImpedidos={periodosImpedidos}
                        desativado={aGuardar}
                        aoSelecionar={(novoInicio, novoFim) => {
                            if (novoInicio === inicio && novoFim === fim) return;

                            setInicio(novoInicio);
                            setFim(novoFim);

                            if (aPartirDaCandidatura) {
                                setIdTalhaoSelecionado('');
                                setResultadoTalhoes(null);
                                setErroAcao('');
                                setErros({});
                            }
                        }}
                    />

                    {aPartirDaCandidatura && inicio && fim && (
                        !resultadoTalhoes ? (
                            <p role="status" className="text-sm text-secundario">
                                A consultar talhões disponíveis...
                            </p>
                        ) : resultadoTalhoes.erro ? (
                            <>
                                <AlertaErro>{resultadoTalhoes.erro}</AlertaErro>

                                <button
                                    type="button"
                                    className="botao-secundario"
                                    onClick={() => {
                                        setResultadoTalhoes(null);
                                        setTentativa((valor) => valor + 1);
                                    }}
                                >
                                    Tentar novamente
                                </button>
                            </>
                        ) : resultadoTalhoes.lista.length === 0 ? (
                            <p role="status" className="text-sm text-secundario">
                                Não há talhões disponíveis nesse período. Escolha outras datas.
                            </p>
                        ) : (
                            <Campo
                                id="talhao-atribuicao"
                                label="Talhão *"
                                erro={erros.idTalhao}
                            >
                                <select
                                    id="talhao-atribuicao"
                                    value={idTalhaoSelecionado}
                                    onChange={(evento) => setIdTalhaoSelecionado(evento.target.value)}
                                    className={classesInput(erros.idTalhao?.length)}
                                    aria-invalid={Boolean(erros.idTalhao?.length)}
                                    aria-describedby={erros.idTalhao?.length ? 'talhao-atribuicao-erro' : undefined}
                                    disabled={aGuardar}
                                    required
                                >
                                    <option value="">Selecione um talhão</option>

                                    {resultadoTalhoes.lista.map((opcao) => (
                                        <option key={opcao.id} value={opcao.id}>
                                            {opcao.nome}
                                        </option>
                                    ))}
                                </select>
                            </Campo>
                        )
                    )}

                    {erroPeriodo && (
                        <p role="alert" className="text-sm text-erro">
                            {erroPeriodo}
                        </p>
                    )}

                    <AlertaErro>{erroAcao}</AlertaErro>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            className="botao-principal"
                            disabled={aGuardar || (aPartirDaCandidatura && !idTalhaoSelecionado)}
                        >
                            {aGuardar
                                ? 'A registar...'
                                : emEdicao
                                    ? 'Guardar datas'
                                    : 'Confirmar atribuição'
                            }
                        </button>

                        <button
                            type="button"
                            className="botao-secundario"
                            onClick={fechar}
                            disabled={aGuardar}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            {(aCarregar || erroConsulta || (!emEdicao && !aPartirDaCandidatura && candidaturas.length === 0)) && (
                <button
                    type="button"
                    className="botao-secundario mt-6"
                    onClick={fechar}
                >
                    Cancelar
                </button>
            )}
        </dialog>
    );
}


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
    talhao,
    aoFechar,
    aoGuardar,
    aoSessaoExpirada,
}) {
    const dialogo = useRef(null);
    const aEnviar = useRef(false);

    const [candidaturas, setCandidaturas] = useState([]);
    const [idCandidatura, setIdCandidatura] = useState('');
    const [inicio, setInicio] = useState('');
    const [fim, setFim] = useState('');
    const [periodosImpedidos, setPeriodosImpedidos] = useState([]);

    const [aCarregar, setACarregar] = useState(true);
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
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErroConsulta('');

            try {
                const respostas = await Promise.all([
                    listarCandidaturasElegiveis(talhao.idHorta),
                    listarAtribuicoesDoTalhao(talhao.id),
                    listarIndisponibilidadesDeTalhoes(),
                ]);

                if (!aceitarResposta) return;

                if (respostas.some((resposta) => resposta.status === 401)) {
                    aoSessaoExpirada();
                    return;
                }

                const falha = respostas.find((resposta) => !resposta.ok);

                if (falha) {
                    throw new Error(
                        corpo.mensagem ??
                        'Não foi possível consultar os dados da atribuição.',
                    );
                }

                const [
                    respostaCandidaturas,
                    respostaAtribuicoes,
                    respostaIndisponibilidades,
                ] = respostas;

                const listaCandidaturas = respostaCandidaturas.corpo.dados?.candidaturas;
                const listaAtribuicoes = respostaAtribuicoes.corpo.dados?.atribuicoes;
                const listaIndisponibilidades= respostaIndisponibilidades.corpo.dados;

                if (
                    !Array.isArray(listaCandidaturas) ||
                    !Array.isArray(listaAtribuicoes) ||
                    !Array.isArray(listaIndisponibilidades)
                ) {
                    throw new Error('A resposta dos dados da atribuição é inválida.');
                }

                const indisponibilidadesDoTalhao = listaIndisponibilidades.filter(
                    (item) => Number(item.idTalhao) === Number(talhao.id),
                );

                setCandidaturas(listaCandidaturas);

                setPeriodosImpedidos(
                    criarPeriodosImpedidos(
                        listaAtribuicoes,
                        indisponibilidadesDoTalhao,
                        Number(talhao.diasPousio ?? 0),
                    ),
                );
            } catch (erro) {
                if (aceitarResposta) {
                    setErroConsulta(erro.message ?? 'Não foi possível ligar ao servidor.');
                }
            } finally {
                if (aceitarResposta) setACarregar(false);
            }
        };

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [talhao.id, talhao.idHorta, talhao.diasPousio, tentativa, aoSessaoExpirada]);

    function fechar() {
        if (aEnviar.current) return;

        aoFechar();
    }

    async function guardar(evento) {
        evento.preventDefault();

        if (aEnviar.current) return;

        setErroAcao('');
        setErros({});

        if (!idCandidatura || !inicio || !fim) {
            setErroAcao('Selecione o candidato e o período completo.');
            return;
        }

        if (inicio < obterHoje()) {
            setErroAcao('A data de início não pode ser anterior ao dia atual.');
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
            const { ok, status, corpo } = await criarAtribuicao({
                idCandidatura: Number(idCandidatura),
                idTalhao: talhao.id,
                dataInicio: inicio,
                dataFim: fim,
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
                Atribuir {talhao.nome}
            </h2>

            <p className="mt-2 text-sm text-secundario">
                Selecione uma candidatura aprovada e o período de utilização.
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
            ) : candidaturas.length === 0 ? (
                <p className="mt-6 text-secundario">
                    Não existem candidaturas elegíveis para esta atribuição.
                </p>
            ) : (
                <form onSubmit={guardar} className="mt-6 space-y-6">
                    <p className="text-apoio text-secundario">
                        Os campos com * são obrigatórios.
                    </p>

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

                    <CalendarioIntervalo
                        inicio={inicio}
                        fim={fim}
                        hoje={obterHoje()}
                        dataMinima={obterHoje()}
                        nomePeriodo="utilização"
                        periodosImpedidos={periodosImpedidos}
                        desativado={aGuardar}
                        aoSelecionar={(novoInicio, novoFim) => {
                            setInicio(novoInicio);
                            setFim(novoFim);
                        }}
                    />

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
                            disabled={aGuardar}
                        >
                            {aGuardar ? 'A registar...' : 'Confirmar atribuição'}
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

            {(aCarregar || erroConsulta || candidaturas.length === 0) && (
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


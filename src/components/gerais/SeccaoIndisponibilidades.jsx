import { useEffect, useState } from "react";

import CalendarioIntervalo from "./CalendarioIntervalo.jsx";
import {
    AlertaErro,
    AlertaSucesso,
    Campo,
    classesInput,
} from '../gerais/CamposFormulario.jsx';

import {
    listarIndisponibilidadesDeTalhoes,
    criarIndisponibilidade,
    atualizarIndisponibilidade,
    cancelarIndisponibilidade,
} from '../../services/indisponibilidade.service.js';

const soData = (valor) => valor.slice(0, 10);
const mostrarData = (valor) => soData(valor).split('-').reverse().join('/');

const formatoHoje = new Intl.DateTimeFormat('sv-SE', { //este formato de data é mais fácil para organizar por ordem crescente do texto
    timeZone: 'Europe/Lisbon',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const obterEstado = (indisponibilidade, hoje) => {
    if (!indisponibilidade.ativo) return 'Cancelada';
    if (hoje < soData(indisponibilidade.dataInicio)) return 'Agendada';
    if (hoje > soData(indisponibilidade.dataFim)) return 'Terminada';
    return 'Em vigor';
};

export default function SeccaoIndisponibilidades({
    idTalhao,
    aoSessaoExpirada,
}) {
    const [indisponibilidades, setIndisponibilidades] = useState([]);
    const [filtro, setFiltro] = useState('Todas');
    const [formulario, setFormulario] = useState(null);
    const [idACancelar, setIdACancelar] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [aGuardar, setAGuardar] = useState(false);
    const [erroLista, setErroLista] = useState('');
    const [erroAcao, setErroAcao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let aceitarResposta = true;

        const carregar = async () => {
            try {
                const { ok, status, corpo } = await listarIndisponibilidadesDeTalhoes();

                if (!aceitarResposta) return;
                if (status === 401) return aoSessaoExpirada();

                if (!ok) {
                    setErroLista(
                        corpo.mensagem ?? 'Não foi possível consultar as indisponibilidades.',
                    );
                    return;
                }

                setIndisponibilidades(corpo.dados.filter((item) => item.idTalhao === idTalhao));
            } catch {
                if (aceitarResposta) setErroLista('Não foi possível ligar ao servidor.');
            } finally {
                if (aceitarResposta) setACarregar(false);
            }
        };

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [idTalhao, tentativa, aoSessaoExpirada]);

    const hoje = formatoHoje.format(new Date());

    const visiveis = indisponibilidades
        .map((item) => ({ ...item, estado: obterEstado(item, hoje) }))
        .filter(({ estado }) => {
            if (filtro === 'Todas') return true;
            if (filtro === 'Histórico') return estado === 'Terminada' || estado === 'Cancelada';
            return estado === filtro;
        })
        .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));

    const abrirFormulario = (item = null) => {
        setErroAcao('');
        setMensagem('');
        setIdACancelar(null);
        setFormulario({
            id: item?.id ?? null,
            dataInicio: item ? soData(item.dataInicio) : '',
            dataFim: item ? soData(item.dataFim) : '',
            motivo: item?.motivo ?? '',
        });
    };

    const executar = async (pedido, textoSucesso) => {
        setAGuardar(true);
        setErroAcao('');
        setMensagem('');

        try {
            const { ok, status, corpo } = await pedido();

            if (status === 401) return aoSessaoExpirada();

            if (!ok) {
                const erroCampo = Object.values(corpo.erros ?? {})
                    .flat()
                    .find(Boolean);

                setErroAcao(
                    erroCampo ??
                    corpo.mensagem ??
                    'Não foi possível concluir a operação.',
                );
                return;
            }

            const guardado = corpo.dados;

            setIndisponibilidades((anteriores) => [
                ...anteriores.filter((item) => item.id !== guardado.id),
                guardado,
            ]);
            setFormulario(null);
            setIdACancelar(null);
            setFiltro('Todas');
            setMensagem(textoSucesso);
        } catch {
            setErroAcao('Não foi possível ligar ao servidor.');
        } finally {
            setAGuardar(false);
        }
    };

    const guardar = (evento) => {
        evento.preventDefault();
        if (aGuardar) return;

        const { id, dataInicio, dataFim, motivo } = formulario;

        if (!dataInicio || !dataFim) {
            setErroAcao('Selecione o primeiro e o último dia da indisponibilidade.');
            return;
        }

        const dados = {
            idTalhao,
            dataInicio,
            dataFim,
            motivo: motivo.trim() || null,
        };

        executar(
            () => id === null
                ? criarIndisponibilidade(dados)
                : atualizarIndisponibilidade(id, dados),
            id === null ? 'Indisponibilidade registada.' : 'Alterações guardadas.',
        );
    };

    const aEditar = formulario?.id != null;

    return (
        <section className="cartao mt-6" aria-labelledby="titulo-indisponibilidades">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="titulo-indisponibilidades" className="titulo-seccao">
                    Indisponibilidades
                </h2>

                {!aCarregar && !erroLista && !formulario && (
                    <button
                        type="button"
                        className="botao-principal"
                        disabled={aGuardar}
                        onClick={() => abrirFormulario()}
                    >
                        Registar indisponibilidade
                    </button>
                )}
            </div>

            <AlertaSucesso>{mensagem}</AlertaSucesso>
            <AlertaErro>{erroLista}</AlertaErro>

            {aCarregar && (
                <p role="status" className="mt-4 text-secundario">
                    A carregar...
                </p>
            )}

            {erroLista && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={() => {
                        setErroLista(''),
                            setACarregar(true),
                            setTentativa((anterior) => anterior + 1);
                    }}
                >
                    Tentar novamente
                </button>
            )}

            {formulario && (
                <form onSubmit={guardar} className="mt-6 space-y-4">
                    <h3 className="font-semibold">
                        {aEditar ? 'Editar indisponibilidade' : 'Nova indisponibilidade'}
                    </h3>

                    <CalendarioIntervalo
                        key={formulario.id ?? 'novo'}
                        inicio={formulario.dataInicio}
                        fim={formulario.dataFim}
                        hoje={hoje}
                        desativado={aGuardar}
                        aoSelecionar={(dataInicio, dataFim) =>
                            setFormulario((anterior) => ({
                                ...anterior,
                                dataInicio,
                                dataFim,
                            }))
                        }
                    />

                    <Campo id="motivo-indisponibilidade" label="Motivo">
                        <textarea
                            id="motivo-indisponibilidade"
                            className={classesInput()}
                            value={formulario.motivo}
                            disabled={aGuardar}
                            onChange={(evento) => {
                                const motivo = evento.target.value;
                                setFormulario((anterior) => ({ ...anterior, motivo }));
                            }}
                        />
                    </Campo>

                    <AlertaErro>{erroAcao}</AlertaErro>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            className="botao-secundario"
                            disabled={aGuardar}
                            onClick={() => {
                                setFormulario(null);
                                setErroAcao('');
                            }}
                        >
                            Fechar formulário
                        </button>

                        <button
                            type="submit"
                            className="botao-principal"
                            disabled={aGuardar}
                        >
                            {aGuardar ? 'A guardar...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            )}

            {!aCarregar && !erroLista && (
                <>
                    <div className="mt-6 max-w-xs">
                        <Campo id="filtro-indisponibilidades" label="Filtrar por estado">
                            <select
                                id="filtro-indisponibilidades"
                                className={classesInput()}
                                value={filtro}
                                onChange={(evento) => setFiltro(evento.target.value)}
                            >
                                <option value="Todas">Todas</option>
                                <option value="Agendada">Agendadas</option>
                                <option value="Em vigor">Em vigor</option>
                                <option value="Histórico">Terminadas e canceladas</option>
                            </select>
                        </Campo>
                    </div>

                    {visiveis.length === 0 && (
                        <p className="mt-4 text-secundario">
                            Nenhuma indisponibilidade para este filtro.
                        </p>
                    )}

                    <ul className="mt-4 divide-y divide-contorno">
                        {visiveis.map((item) => (
                            <li key={item.id} className="py-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className="font-semibold">
                                        {mostrarData(item.dataInicio)} a {mostrarData(item.dataFim)}
                                    </p>

                                    <span className="rounded-full bg-suave px-3 py-1 text-apoio text-principal">
                                        {item.estado}
                                    </span>
                                </div>

                                <p className="mt-1 text-sm text-secundario">
                                    {item.motivo || "Sem motivo indicado"}
                                </p>

                                {idACancelar === item.id ? (
                                    <div className="mt-3 rounded-controle bg-aviso-fundo p-3">
                                        <p>Cancelar esta indisponibilidade?</p>
                                        <AlertaErro>{erroAcao}</AlertaErro>

                                        <div className="mt-3 flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                className="botao-secundario"
                                                disabled={aGuardar}
                                                onClick={() => {
                                                    setIdACancelar(null);
                                                    setErroAcao('');
                                                }}
                                            >
                                                Manter indisponibilidade
                                            </button>

                                            <button
                                                type="button"
                                                className="botao-principal"
                                                disabled={aGuardar}
                                                onClick={() => executar(
                                                    () => cancelarIndisponibilidade(item.id),
                                                    'Indisponibilidade cancelada.',
                                                )}
                                            >
                                                Confirmar cancelamento
                                            </button>
                                        </div>
                                    </div>
                                ) : item.ativo && !formulario && idACancelar === null && (
                                    <div className="mt-3 flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            onClick={() => abrirFormulario(item)}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            className="botao-secundario"
                                            onClick={() => {
                                                setErroAcao('');
                                                setMensagem('');
                                                setIdACancelar(item.id);
                                            }}
                                        >
                                            Cancelar indisponibilidade
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
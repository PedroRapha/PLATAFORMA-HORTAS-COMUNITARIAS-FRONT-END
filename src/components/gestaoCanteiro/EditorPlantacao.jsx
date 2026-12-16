import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Campo,
    classesInput,
    AlertaErro,
} from "../gerais/CamposFormulario.jsx";

import { useAuth } from "../../context/AuthContext.jsx";
import {
    criarPlantacao,
    editarPlantacao,
} from "../../services/plantacao.service.js";

export default function EditorPlantacao({ canteiro, culturas, plantacao = null }) {
    const navigate = useNavigate();
    const { terminarSessao } = useAuth();
    const novo = plantacao === null;

    const { talhao } = canteiro;
    const destinoTalhao = `/hortas/${talhao.idHorta}/talhoes/${talhao.id}`;

    const destinoCancelar = novo
        ? destinoTalhao
        : `/plantacoes/${plantacao.id}`;

    const [idCultura, setIdCultura] = useState(plantacao ? String(plantacao.idCultura) : '');
    const [qnt, setQnt] = useState(plantacao?.qnt == null ? '' : String(plantacao.qnt));
    //o slice vem para deixar a data como AAAA-MM-DD
    const [dataPlantioPrevista, setDataPlantioPrevista] = useState(plantacao?.dataPlantioPrevista?.slice(0, 10) ?? '');
    const [dataPlantio, setDataPlantio] = useState(plantacao?.dataPlantio?.slice(0, 10) ?? '');
    const [dataColheitaPrevista, setDataColheitaPrevista] = useState(plantacao?.dataColheitaPrevista?.slice(0, 10) ?? '');

    const [erros, setErros] = useState({});
    const [erro, setErro] = useState('');
    const [aEnviar, setAEnviar] = useState(false);

    // limpa a mensagem de erro do campo que o utilizador começou a corrigir
    const limparErroCampo = (campo) => {
        setErros((anteriores) => ({
            ...anteriores,
            [campo]: undefined,
        }));
        setErro('');
    };

    const guardar = async (evento) => {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');
        setErros({});

        //converte os valores dos inputs para os tipos esperados pela API
        // Campos opcionais vazios seguem como null; zero não é usado
        // para representar uma quantidade ou uma data não indicada.
        const dados = {
            idCultura: Number(idCultura),
            qnt: qnt.trim() === '' ? null : Number(qnt),
            dataPlantioPrevista: dataPlantioPrevista || null,
            dataPlantio: dataPlantio || null,
            dataColheitaPrevista: dataColheitaPrevista || null,
        };

        try {
            const resposta = novo
                ? await criarPlantacao(canteiro.id, dados)
                : await editarPlantacao(plantacao.id, dados);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                setErros(resposta.corpo.erros ?? {});
                setErro(
                    resposta.corpo.mensagem ?? 'Não foi possível guardar. Verifique os campos indicados.',
                );
                return;
            }

            const guardada = resposta.corpo.dados?.plantacao;

            if (!guardada?.id) {
                setErro('O servidor devolveu uma resposta inválida.');
                return;
            }

            navigate(`/plantacoes/${guardada.id}`, {
                replace: true,
                state: {
                    mensagem: novo
                        ? 'Plantação registada com sucesso.'
                        : 'Plantação atualizada com sucesso.',
                },
            });
        } catch {
            setErro('Não foi possível ligar ao servidor.');
        } finally {
            setAEnviar(false);
        }
    };

    return (
        <form onSubmit={guardar} className="cartao mt-6">
            <h2 className="titulo-seccao">Dados da plantação</h2>

            <AlertaErro>{erro}</AlertaErro>

            <fieldset
                disabled={aEnviar}
                className="mt-6 grid gap-6 sm:grid-cols-2"
            >
                <Campo
                    id="idCultura"
                    label="Cultura *"
                    erro={erros.idCultura}
                >
                    <select
                        id="idCultura"
                        name="idCultura"
                        required
                        value={idCultura}
                        onChange={(evento) => {
                            setIdCultura(evento.target.value);
                            limparErroCampo('idCultura');
                        }}
                        className={classesInput(erros.idCultura)}
                        aria-invalid={Boolean(erros.idCultura)}
                        aria-describedby={erros.idCultura ? 'idCultura-erro' : undefined}
                    >
                        <option
                            value="">Selecione uma cultura</option>

                        {culturas.map((cultura) => (
                            <option key={cultura.id} value={cultura.id}>
                                {cultura.nome}
                            </option>
                        ))}
                    </select>
                </Campo>

                <Campo
                    id="qnt"
                    label="Quantidade"
                    erro={erros.qnt}
                >
                    <input
                        id="qnt"
                        name="qnt"
                        type="number"
                        min={1}
                        max={2147483647}
                        step={1}
                        value={qnt}
                        onChange={(evento) => {
                            setQnt(evento.target.value);
                            limparErroCampo('qnt');
                        }}
                        className={classesInput(erros.qnt)}
                        aria-invalid={Boolean(erros.qnt)}
                        aria-describedby={erros.qnt ? 'qnt-erro' : undefined}
                    />
                </Campo>

                <Campo
                    id="dataPlantioPrevista"
                    label="Plantação prevista"
                    erro={erros.dataPlantioPrevista}
                >
                    <input
                        id="dataPlantioPrevista"
                        name="dataPlantioPrevista"
                        type="date"
                        value={dataPlantioPrevista}
                        onChange={(evento) => {
                            setDataPlantioPrevista(evento.target.value);
                            limparErroCampo('dataPlantioPrevista');
                        }}
                        className={classesInput(erros.dataPlantioPrevista)}
                        aria-invalid={Boolean(erros.dataPlantioPrevista)}
                        aria-describedby={
                            erros.dataPlantioPrevista
                                ? 'dataPlantioPrevista-erro'
                                : undefined
                        }
                    />
                </Campo>

                <Campo
                    id="dataPlantio"
                    label="Plantação efetiva"
                    erro={erros.dataPlantio}
                >
                    <input
                        id="dataPlantio"
                        name="dataPlantio"
                        type="date"
                        value={dataPlantio}
                        onChange={(evento) => {
                            setDataPlantio(evento.target.value);
                            limparErroCampo('dataPlantio');
                        }}
                        className={classesInput(erros.dataPlantio)}
                        aria-invalid={Boolean(erros.dataPlantio)}
                        aria-describedby={
                            erros.dataPlantio
                                ? 'dataPlantio-erro'
                                : undefined
                        }
                    />
                </Campo>

                <Campo
                    id="dataColheitaPrevista"
                    label="Colheita prevista"
                    erro={erros.dataColheitaPrevista}
                >
                    <input
                        id="dataColheitaPrevista"
                        name="dataColheitaPrevista"
                        type="date"
                        value={dataColheitaPrevista}
                        onChange={(evento) => {
                            setDataColheitaPrevista(evento.target.value);
                            limparErroCampo('dataColheitaPrevista');
                        }}
                        className={classesInput(erros.dataColheitaPrevista)}
                        aria-invalid={Boolean(erros.dataColheitaPrevista)}
                        aria-describedby={
                            erros.dataColheitaPrevista
                                ? 'dataColheitaPrevista-erro'
                                : undefined
                        }
                    />
                </Campo>
            </fieldset>

            <div className="mt-6 flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={aEnviar}
                    className="botao-principal"
                >
                    {aEnviar
                        ? 'A guardar...'
                        : novo
                            ? 'Registar plantação'
                            : 'Guardar alterações'}
                </button>

                {aEnviar ? (
                    <button
                        type="button"
                        disabled
                        className="botao-secundario"
                    >
                        Cancelar
                    </button>
                ) : (
                    <Link
                        to={destinoCancelar}
                        className="botao-secundario"
                    >
                        Cancelar
                    </Link>
                )}
            </div>
        </form>
    );
}
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    AlertaErro,
    classesInput,
} from "../gerais/CamposFormulario.jsx"

import { useAuth } from "../../context/AuthContext.jsx";
import {
    listarPlantacoesDoCanteiro,
} from "../../services/plantacao.service.js";
import {
    estadosPlantacao,
    formatarDataPlantacao,
} from "./formatosPlantacao.js";

export default function SeccaoPlantacoes({ idCanteiro }) {
    const navigate = useNavigate();
    const { terminarSessao } = useAuth();

    const [plantacoes, setPlantacoes] = useState([]);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);
    const [filtro, setFiltro] = useState('TODAS');

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');

            try {
                const resposta = await listarPlantacoesDoCanteiro(idCanteiro);

                if (!aceitarResposta) return;

                if (resposta.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!resposta.ok) {
                    setErro(
                        resposta.corpo.mensagem ??
                        'Não foi possível consultar as plantações.'
                    );
                    return;
                }

                const lista = resposta.corpo.dados?.plantacoes;

                if (!Array.isArray(lista)) {
                    setErro('A resposta das plantações é inválida.');
                    return;
                }

                setPlantacoes(lista);
            } catch {
                if (aceitarResposta) {
                    setErro('Não foi possível ligar ao servidor.')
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
    }, [idCanteiro, tentativa, terminarSessao]);

    function recarregarLista() {
        setACarregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    const plantacoesVisiveis = plantacoes.filter(
        (plantacao) =>
            filtro === 'TODAS' || plantacao.estado === filtro,
    );

    return (
        <section
            className="mt-6"
            aria-labelledby={`titulo-plantacoes-${idCanteiro}`}
        >
            <h4
                id={`titulo-plantacoes-${idCanteiro}`}
                className="titulo-seccao"
            >
                Plantações
            </h4>

            {aCarregar && (
                <p className="mt-4 text-secundario" role="status">
                    A carregar as plantações...
                </p>
            )}

            <AlertaErro>{erro}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={recarregarLista}
                >
                    Tentar novamente
                </button>
            )}

            {!aCarregar && !erro && (
                <>
                    <div className="mt-4 max-w-xs">
                        <label
                            htmlFor={`filtro-plantacoes-${idCanteiro}`}
                            className="mb-2 block text-sm"
                        >
                            Estado da plantação
                        </label>

                        <select
                            id={`filtro-plantacoes-${idCanteiro}`}
                            value={filtro}
                            onChange={(evento) => setFiltro(evento.target.value)}
                            className={classesInput()}
                        >
                            <option value="TODAS">Todas</option>

                            {Object.entries(estadosPlantacao).map(([valor, estado]) => (
                                <option key={valor} value={valor}>
                                    {estado.texto}
                                </option>
                            ))}
                        </select>
                    </div>

                    {plantacoesVisiveis.length === 0 ? (
                        <p className="mt-4 text-sm text-secundario">
                            {plantacoes.length === 0
                                ? 'Ainda não existem plantações neste canteiro.'
                                : 'Não há plantações para o estado selecionado.'}
                        </p>
                    ) : (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-center text-sm">
                                <caption className="sr-only">
                                    Plantações do canteiro
                                </caption>

                                <thead className="bg-suave text-secundario">
                                    <tr>
                                        <th scope="col" className="p-3">
                                            Cultura
                                        </th>
                                        <th scope="col" className="p-3">
                                            Quantidade
                                        </th>
                                        <th scope="col" className="p-3">
                                            Plantação
                                        </th>
                                        <th scope="col" className="p-3">
                                            Colheita
                                        </th>
                                        <th scope="col" className="p-3">
                                            Estado
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {plantacoesVisiveis.map((plantacao) => {
                                        const estado = estadosPlantacao[plantacao.estado];

                                        const destino = `/plantacoes/${plantacao.id}`;

                                        return (
                                            <tr
                                                key={plantacao.id}
                                                className="cursor-pointer border-b border-contorno hover:bg-suave focus-within:bg-suave"
                                                onClick={(evento) => {
                                                    if (
                                                        // procura um elemento que seja <a> ou <button> e dá prioridade a este. Caso contrário, vai para o destino definido
                                                        evento.target.closest(
                                                            'a, button',
                                                        )
                                                    ) return;

                                                    navigate(destino);
                                                }}
                                            >
                                                <th
                                                    scope="row"
                                                    className="p-3 font-medium"
                                                >
                                                    <Link
                                                        to={destino}
                                                        className="text-principal underline"
                                                    >
                                                        {plantacao.cultura.nome}
                                                    </Link>
                                                </th>

                                                <td className="p-3">
                                                    {plantacao.qnt ?? 'Por indicar'}
                                                </td>

                                                {/* Dá prioridade à data efetiva. Na sua ausência, identifica
                                                a previsão. Sem ambas, apresenta “Por indicar”. */}
                                                <td className="whitespace-nowrap p-3">
                                                    {formatarDataPlantacao(
                                                        plantacao.dataPlantio ?? plantacao.dataPlantioPrevista,
                                                        'Por indicar',
                                                    )}

                                                    {!plantacao.dataPlantio && plantacao.dataPlantioPrevista && (
                                                        <>
                                                            <br />
                                                            <span className="text-apoio text-secundario">
                                                                (prevista)
                                                            </span>
                                                        </>
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap p-3">
                                                    {formatarDataPlantacao(
                                                        plantacao.dataColheita ?? plantacao.dataColheitaPrevista,
                                                        'Por indicar',
                                                    )}

                                                    {!plantacao.dataColheita && plantacao.dataColheitaPrevista && (
                                                        <>
                                                            <br />
                                                            <span className="text-apoio text-secundario">
                                                                (prevista)
                                                            </span>
                                                        </>
                                                    )}
                                                </td>

                                                <td className="p-3">
                                                    <span
                                                        className={`whitespace-nowrap rounded-full px-2 py-1 ${estado.classes}`}
                                                    >
                                                        {estado.texto}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </section>
    );
}
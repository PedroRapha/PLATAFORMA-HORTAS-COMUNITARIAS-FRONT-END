import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import EditorPlantacao from "../components/gestaoCanteiro/EditorPlantacao.jsx";
import { AlertaErro } from "../components/gerais/CamposFormulario.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import { obterTalhao } from "../services/talhao.service.js";
import {
    obterPlantacao,
    listarCulturas,
} from "../services/plantacao.service.js"

export default function FormularioPlantacao() {
    const {
        idHorta,
        idTalhao,
        idCanteiro,
        idPlantacao,
    } = useParams();

    const { terminarSessao } = useAuth();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const [dados, setDados] = useState(null);
    const [aCarregar, setACarregar] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);

    const emEdicao = idPlantacao !== undefined;
    const titulo = emEdicao
        ? 'Editar plantação'
        : 'Registar plantação';

    const canteiro = dados?.canteiro;
    const talhao = canteiro?.talhao;

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setDados(null);

            try {
                const [respostaDados, respostaCulturas] = await Promise.all([
                    emEdicao
                        ? obterPlantacao(idPlantacao)
                        : obterTalhao(idTalhao),
                    listarCulturas(),
                ]);

                if (!aceitarResposta) return;

                if (respostaDados.status === 401 || respostaCulturas.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!respostaDados.ok || !respostaCulturas.ok) {
                    const falha = !respostaDados.ok
                        ? respostaDados
                        : respostaCulturas;

                    setErro(
                        falha.corpo.mensagem ?? 'Não foi possível carregar o formulário.',
                    );
                    return;
                }

                const culturas = respostaCulturas.corpo.dados?.culturas;

                if (!Array.isArray(culturas)) {
                    setErro('A resposta das culturas é inválida.');
                    return;
                }

                let plantacao = null;
                let canteiroEncontrado;

                if (emEdicao) {
                    plantacao = respostaDados.corpo.dados?.plantacao;
                    canteiroEncontrado = plantacao?.canteiro;
                } else {
                    const dadosTalhao = respostaDados.corpo.dados;

                    if (!dadosTalhao) {
                        setErro('A resposta do talhão é inválida.');
                        return;
                    }

                    if (dadosTalhao.idHorta !== Number(idHorta)) {
                        setErro('O talhão não pertence à horta indicada.');
                        return;
                    }

                    const encontrado = dadosTalhao.canteiros?.find(
                        (item) => item.id === Number(idCanteiro),
                    );

                    if (encontrado) {
                        canteiroEncontrado = {
                            ...encontrado,
                            talhao: dadosTalhao,
                        };
                    }
                }

                if (!canteiroEncontrado?.talhao) {
                    setErro('Canteiro indisponível para esta operação.');
                    return;
                }

                setDados({
                    culturas,
                    plantacao,
                    canteiro: canteiroEncontrado,
                });
            } catch {
                if (aceitarResposta) setErro('Não foi possível carregar o formulário.');
            } finally {
                if (aceitarResposta) setACarregar(false);
            }
        }

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [
        emEdicao,
        idHorta,
        idTalhao,
        idCanteiro,
        idPlantacao,
        tentativa,
        terminarSessao,
    ]);

    function tentarNovamente() {
        setACarregar(true);
        setErro('');
        setDados(null);
        setTentativa((valor) => valor + 1);
    }

    const podeEditar =
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === talhao?.idHorta;

    let impedimento = '';

    if (canteiro && !aValidarPapeis) {
        if (!podeEditar) {
            impedimento = 'O perfil selecionado não pode gerir esta plantação.';
        } else if (emEdicao && dados.plantacao.estado === 'CANCELADA') {
            impedimento = 'Uma plantação cancelada não pode ser editada.';
        } else if (canteiro.estado !== 'ATIVO') {
            impedimento = 'Só é possível gerir plantações em canteiros ativos.';
        } else if (dados.culturas.length === 0) {
            impedimento = 'Ainda não existem culturas disponíveis no catálogo.';
        }
    }

    return (
        <AppLayout caminhoAtual={titulo}>
            <h1 className="titulo-pagina">{titulo}</h1>

            {talhao && (
                <p className="mt-2 text-secundario">
                    {talhao.nome} · {canteiro.nome}
                </p>
            )}

            {(aCarregar || aValidarPapeis) && (
                <p className="mt-6" role="status">
                    A carregar...
                </p>
            )}

            <AlertaErro>{erro || impedimento}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={tentarNovamente}
                >
                    Tentar novamente
                </button>
            )}

            {!aCarregar && !aValidarPapeis && !erro && !impedimento && dados && (
                <EditorPlantacao
                    canteiro={canteiro}
                    culturas={dados.culturas}
                    plantacao={dados.plantacao}
                />
            )}

            {talhao && (
                <Link
                    to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
                    className="mt-6 inline-block text-principal hover:underline"
                >
                    ← Voltar ao talhão
                </Link>
            )}
        </AppLayout>
    );
}
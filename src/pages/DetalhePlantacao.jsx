import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import CartaoDetalhePlantacao from "../components/gestaoCanteiro/CartaoDetalhePlantacao.jsx";
import {
    AlertaErro,
    AlertaSucesso,
} from "../components/gerais/CamposFormulario.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import { obterPlantacao } from "../services/plantacao.service.js";

export default function DetalhePlantacao() {
    const location = useLocation();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const { idPlantacao } = useParams();
    const { terminarSessao } = useAuth();

    const [plantacao, setPlantacao] = useState(null);
    const [erro, setErro] = useState('');
    const [aCarregar, setACarregar] = useState(true);
    const [tentativa, setTentativa] = useState(0);

    const talhao = plantacao?.canteiro.talhao;

    const podeEditar =
        !aValidarPapeis &&
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === talhao?.idHorta &&
        plantacao?.canteiro.estado === 'ATIVO';

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            setACarregar(true);
            setErro('');
            setPlantacao(null);

            try {
                const resposta = await obterPlantacao(idPlantacao);

                if (!aceitarResposta) return;

                if (resposta.status === 401) {
                    terminarSessao();
                    return;
                }

                if (!resposta.ok) {
                    setErro(
                        resposta.corpo.mensagem ?? 'Não foi possível consultar a plantação.',
                    );
                    return;
                }

                const dados = resposta.corpo.dados?.plantacao;

                if (!dados) {
                    setErro('A resposta da plantação é inválida');
                    return;
                }

                setPlantacao(dados);
            } catch {
                if(aceitarResposta) setErro('Não foi possível ligar ao servidor.');
            } finally {
                if(aceitarResposta) setACarregar(false);
            }
        }

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [idPlantacao, tentativa, terminarSessao]);

    function tentarNovamente() {
        setACarregar(true);
        setErro('');
        setTentativa((valor) => valor + 1);
    }

    return (
        <AppLayout caminhoAtual="Detalhes da plantação">
            <h1 className="titulo-pagina">Detalhes da plantação</h1>

            {aCarregar && (
                <p className="mt-6" role="status">
                    A carregar...
                </p>
            )}

            <AlertaErro>{erro}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={tentarNovamente}
                >
                    Tentar novamente
                </button>
            )}

            {!aCarregar && !erro && plantacao && (
                <>
                    <p className="mt-2 text-secundario">
                        {talhao.horta.nome} · {talhao.nome}
                    </p>

                    <AlertaSucesso>{location.state?.mensagem}</AlertaSucesso>

                    <CartaoDetalhePlantacao plantacao={plantacao} />

                    {podeEditar && (
                        <Link
                            to={`/plantacoes/${plantacao.id}/editar`}
                            className="botao-principal mt-6 mr-3"
                        >
                            Editar plantação
                        </Link>
                    )}

                    <Link
                        to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
                        className="botao-secundario mt-6"
                    >
                        Voltar ao talhão
                    </Link>
                </>
            )}
        </AppLayout>
    );
}
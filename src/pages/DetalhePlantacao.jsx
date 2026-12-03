import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import CartaoDetalhePlantacao from "../components/gestaoCanteiro/CartaoDetalhePlantacao.jsx";
import {
    AlertaErro,
    AlertaSucesso,
} from "../components/gerais/CamposFormulario.jsx";
import CancelarPlantacaoModal from "../components/gestaoCanteiro/CancelarPlantacaoModal.jsx";
import RegistarColheitaModal from "../components/gestaoCanteiro/RegistarColheitaModal.jsx";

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
    const [aCancelar, setACancelar] = useState(false);
    const [aRegistarColheita, setARegistarColheita] = useState(false);
    const [mensagem, setMensagem] = useState('');

    const talhao = plantacao?.canteiro.talhao;

    const eUtAtivoNaHorta =
        !aValidarPapeis &&
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === talhao?.idHorta &&
        plantacao?.canteiro.estado === 'ATIVO';

    const podeEditar =
        eUtAtivoNaHorta &&
        plantacao?.estado !== 'CANCELADA';

    const podeCancelar =
        eUtAtivoNaHorta &&
        plantacao?.estado === 'PLANEADA' &&
        plantacao.dataPlantio === null &&
        plantacao.dataColheita === null;

    const podeRegistarColheita =
        eUtAtivoNaHorta &&
        plantacao?.estado === 'PLANTADA' &&
        plantacao.dataPlantio !== null &&
        plantacao.dataColheita === null;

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
                if (aceitarResposta) setErro('Não foi possível ligar ao servidor.');
            } finally {
                if (aceitarResposta) setACarregar(false);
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
            {talhao && (
                <Link
                    to={`/hortas/${talhao.idHorta}/talhoes/${talhao.id}`}
                    className="font-semibold text-principal hover:underline"
                >
                    ← Voltar ao talhão
                </Link>
            )}
            <h1 className="titulo-pagina mt-6">Detalhes da plantação</h1>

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

                    <AlertaSucesso>
                        {mensagem || location.state?.mensagem}
                    </AlertaSucesso>

                    <CartaoDetalhePlantacao plantacao={plantacao} />

                    <div className="mt-6 flex flex-wrap gap-3">
                        {podeEditar && (
                            <Link
                                to={`/plantacoes/${plantacao.id}/editar`}
                                className="botao-principal"
                            >
                                Editar plantação
                            </Link>
                        )}

                        {podeRegistarColheita &&(
                            <button
                                type="button"
                                onClick={() => {
                                    setMensagem('');
                                    setARegistarColheita(true);
                                }}
                                className="botao-secundario"
                            >
                                Registar colheita
                            </button>
                        )}

                        {podeCancelar && (
                            <button
                                type="button"
                                onClick={() => {
                                    setMensagem('');
                                    setACancelar(true);
                                }}
                                className="botao-secundario"
                            >
                                Cancelar plantação
                            </button>
                        )}
                    </div>
                </>
            )}

            {aCancelar && podeCancelar &&(
                <CancelarPlantacaoModal
                    plantacao={plantacao}
                    aoFechar={() => setACancelar(false)}
                    aoCancelar={() => {
                        setACancelar(false);
                        setMensagem('Plantação cancelada com sucesso.');
                        tentarNovamente();
                    }}
                />
            )}

            {aRegistarColheita && podeRegistarColheita && (
                <RegistarColheitaModal
                    plantacao={plantacao}
                    aoFechar={() => setARegistarColheita(false)}
                    aoRegistar={() => {
                        setARegistarColheita(false);
                        setMensagem('Colheita registada com sucesso.');

                        //isto é só para atualizar o useEffect com os dados registados
                        tentarNovamente();
                    }}
                />
            )}
        </AppLayout>
    );
}
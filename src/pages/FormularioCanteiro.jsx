import { Link, useParams } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import EditorCanteiro from "../components/gestaoCanteiro/EditorCanteiro.jsx";
import { AlertaErro } from "../components/gerais/CamposFormulario.jsx";

import { usePapeis } from "../context/PapelContext.jsx";
import useDadosTalhao from "../hooks/useDadosTalhao.js";

export default function FormularioCanteiro() {
    const { idHorta, idTalhao, idCanteiro } = useParams();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const {
        talhao,
        erro,
        aCarregar,
        tentarNovamente,
    } = useDadosTalhao(idHorta, idTalhao);

    const emEdicao = idCanteiro !== undefined;
    const titulo = emEdicao ? 'Editar canteiro' : 'Criar canteiro';

    const canteiro = emEdicao
        ? talhao?.canteiros?.find((item) => item.id === Number(idCanteiro))
        : null;

    const podeEditar =
        perfilAtual?.papel?.abreviacao === 'UT' &&
        Number(perfilAtual?.horta?.id) === Number(idHorta) &&
        talhao?.canteiros !== undefined;

    let impedimento = '';

    if (talhao && !aValidarPapeis) {
        if (!podeEditar) {
            impedimento = 'Não tem acesso à gestão de canteiros deste talhão.';
        } else if (emEdicao && !canteiro) {
            impedimento = 'Canteiro não encontrado neste talhão.';
        } else if (emEdicao && canteiro.estado !== 'ATIVO') {
            impedimento = 'Só é possível editar canteiros ativos.';
        }
    }

    return (
        <AppLayout caminhoAtual={titulo}>
            <Link 
                to={`/hortas/${idHorta}/talhoes/${idTalhao}`}
                className="font-semibold text-principal hover:underline"
            >
                ← Voltar ao talhão
            </Link>

            <h1 className="titulo-pagina mt-6">{titulo}</h1>

            <p className="mt-2 text-secundario">
                {talhao?.nome ?? ''}
            </p>

            {(aCarregar || aValidarPapeis) && (
                <p className="mt-6" role="status">A carregar...</p>
            )}

            <AlertaErro>{erro || impedimento}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    onClick={tentarNovamente}
                    className="botao-secundario mt-4"
                >
                    Tentar novamente
                </button>
            )}

            {talhao && !aValidarPapeis && !impedimento && (
                <EditorCanteiro
                    key={`${talhao.id}:${idCanteiro ?? 'novo'}`}
                    talhao={talhao}
                    canteiro={canteiro}
                />
            )}
        </AppLayout>
    );
}
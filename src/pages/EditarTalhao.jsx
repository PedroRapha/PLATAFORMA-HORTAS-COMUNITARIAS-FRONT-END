import { Link, useParams } from 'react-router-dom';

import AppLayout from '../components/layouts/AppLayout.jsx';
import EditorTalhao from '../components/gestaoTalhao/EditorTalhao.jsx';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';

import { usePapeis } from '../context/PapelContext.jsx';
import useDadosTalhao from '../hooks/useDadosTalhao.js';

export default function EditarTalhao() {
    const { idHorta, idTalhao } = useParams();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const { horta, talhao, erro, aCarregar, tentarNovamente, } = useDadosTalhao(idHorta, idTalhao);

    const papel = perfilAtual?.papel?.abreviacao;

    const podeGerir =
        papel === 'ADM' ||
        (
            papel === 'GES' &&
            Number(perfilAtual?.horta?.id) === Number(idHorta)
        );

    return (
        <AppLayout caminhoAtual="Editar talhão">
            <Link
                to={`/hortas/${idHorta}/talhoes/${idTalhao}`}
                className="font-semibold text-principal hover:underline"
            >
                ← Voltar ao talhão
            </Link>

            <h1 className="titulo-pagina mt-6">
                Editar {talhao?.nome ?? 'talhão'}
            </h1>

            <p className="mt-2 text-secundario">
                {horta?.nome ?? ''}
            </p>

            {(aCarregar || aValidarPapeis) && (
                <p className="mt-6" role="status">
                    A carregar...
                </p>
            )}

            <AlertaErro>{erro}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    onClick={tentarNovamente}
                    className="botao-secundario mt-4"
                >
                    Tentar novamente
                </button>
            )}

            {talhao && !aValidarPapeis && (
                talhao.estado === 'ARQUIVADO' ? (
                    <AlertaErro>
                        Este talhão está arquivado e não pode ser editado.
                    </AlertaErro>
                ): podeGerir ? (
                    <EditorTalhao
                        key={talhao.id}
                        idHorta={idHorta}
                        talhao={talhao}
                    />
                ) : (
                    <AlertaErro>
                        O perfil selecionado não permite editar este talhão.
                    </AlertaErro>
                )
            )}
        </AppLayout>
    );
}
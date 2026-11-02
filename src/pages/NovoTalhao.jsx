import { Link, useParams } from 'react-router-dom';

import AppLayout from '../components/layouts/AppLayout.jsx';
import EditorTalhao from '../components/gestaoTalhao/EditorTalhao.jsx';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';

import { usePapeis } from '../context/PapelContext.jsx';
import useDadosTalhao from '../hooks/useDadosTalhao.js';

export default function NovoTalhao() {
    const { idHorta } = useParams();
    const { perfilAtual, aValidarPapeis } = usePapeis();

    const { horta, erro, aCarregar, tentarNovamente, } = useDadosTalhao(idHorta);

    const papel = perfilAtual?.papel?.abreviacao;

    const podeGerir =
        papel === 'ADM' ||
            (
                papel === 'GES' &&
                Number(perfilAtual?.horta?.id) === Number(idHorta)
            );

    return (
        <AppLayout caminhoAtual="Registar talhão">
            <Link
                to={`/hortas/${idHorta}/talhoes`}
                className="font-semibold text-principal hover:underline"
            >
                ← Voltar aos talhões
            </Link>

            <h1 className="titulo-pagina mt-6">
                Registar talhão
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

            {horta && !aValidarPapeis && (
                podeGerir ? (
                    <EditorTalhao
                        key={idHorta}
                        idHorta={idHorta}
                    />
                ) : (
                    <AlertaErro>
                        O perfil selecionado não permite guardar talhões nesta horta.
                    </AlertaErro>
                )
            )}
        </AppLayout>
    );
}
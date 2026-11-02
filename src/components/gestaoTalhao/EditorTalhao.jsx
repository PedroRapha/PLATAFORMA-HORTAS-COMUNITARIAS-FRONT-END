import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext.jsx';

import FormularioTalhao, {
    TALHAO_VAZIO,
    talhaoParaFormulario,
    prepararDadosTalhao,
} from './FormularioTalhao.jsx';

import { AlertaErro } from '../gerais/CamposFormulario.jsx';

import { criarTalhao, editarTalhao } from '../../services/talhao.service.js'

export default function EditorTalhao({ idHorta, talhao = null }) {
    const navigate = useNavigate();
    const { terminarSessao } = useAuth();

    const novo = talhao === null;

    const [valores, setValores] = useState(() =>
        novo
            ? { ...TALHAO_VAZIO }
            : talhaoParaFormulario(talhao),
    );

    const [erros, setErros] = useState({});
    const [erro, setErro] = useState('');
    const [aEnviar, setAEnviar] = useState(false);

    const destinoCancelar = novo
        ? `/hortas/${idHorta}/talhoes`
        : `/hortas/${idHorta}/talhoes/${talhao.id}`;

    const alterar = (evento) => {
        const { name, value } = evento.target;

        setValores((anteriores) => ({
            ...anteriores,
            [name]: value,
        }));

        setErros((anteriores) => ({
            ...anteriores,
            [name]: undefined,
        }));
    };

    const guardar = async (evento) => {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');
        setErros({});

        try {
            const dados = prepararDadosTalhao(valores, idHorta);

            const resposta = novo
                ? await criarTalhao(dados)
                : await editarTalhao(talhao.id, dados);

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

            const guardado = resposta.corpo.dados;

            navigate(
                `/hortas/${idHorta}/talhoes/${guardado.id}`,
                {
                    replace: true,
                    state: {
                        mensagem: novo
                            ? 'Talhão registado com sucesso.'
                            : 'Alterações guardadas.',
                    },
                },
            );
        } catch {
            setErro('Não foi possível ligar ao servidor.');
        } finally {
            setAEnviar(false);
        }
    };

    return (
        <form onSubmit={guardar} className="cartao mt-6">
            <FormularioTalhao
                valores={valores}
                erros={erros}
                aoAlterar={alterar}
                desativado={aEnviar}
            />

            {novo && (
                <p className="mt-6 text-apoio text-secundario">
                    Será criado automaticamente um canteiro inicial com a área total do talhão.
                </p>
            )}

            <AlertaErro>{erro}</AlertaErro>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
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

                <button
                    type="submit"
                    disabled={aEnviar}
                    className="botao-principal"
                >
                    {aEnviar
                        ? 'A guardar...'
                        : novo
                            ? 'Registar talhão'
                            : 'Guardar alterações'}
                </button>
            </div>
        </form>
    );
}
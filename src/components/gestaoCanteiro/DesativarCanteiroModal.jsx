import { useState } from "react";

import JanelaModal, {
    BotaoEnviar,
    RodapeModal,
} from '../espacos/JanelaModal.jsx';
import {
    AlertaErro,
} from '../gerais/CamposFormulario.jsx'

import { useAuth } from '../../context/AuthContext.jsx';
import { desativarCanteiro } from "../../services/canteiro.service.js";

export default function DesativarCanteiroModal({ canteiro, aoFechar, aoDesativar }) {
    const { terminarSessao } = useAuth();
    const [aEnviar, setAEnviar] = useState(false);
    const [erro, setErro] = useState('');

    async function confirmar(evento) {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');

        try {
            const resposta = await desativarCanteiro(canteiro.id);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                setErro(
                    resposta.corpo.mensagem ??
                    'Não foi possível desativar o canteiro.',
                );
                return;
            }

            aoDesativar();
        } catch {
            setErro('Não foi possível ligar ao servidor.');
        } finally {
            setAEnviar(false);
        }
    }

    return (
        <JanelaModal
            aberto
            aoFechar={aoFechar}
            bloqueado={aEnviar}
            titulo="Desativar canteiro"
            descricao={`Pretende desativar ${canteiro.nome}?`}
            tom="aviso"
        >
            <form onSubmit={confirmar}>
                <p className="text-sm text-secundario">
                    A área deste canteiro deixará de contar para a soma das áreas indicadas. As plantações e os registos associados serão preservados para consulta.
                </p>

                <AlertaErro>{erro}</AlertaErro>

                <RodapeModal>
                    <button
                        type="button"
                        disabled={aEnviar}
                        onClick={aoFechar}
                        className="botao-secundario"
                    >
                        Cancelar
                    </button>

                    <BotaoEnviar
                        aEnviar={aEnviar}
                        texto="Desativar canteiro"
                        textoAEnviar="A desativar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
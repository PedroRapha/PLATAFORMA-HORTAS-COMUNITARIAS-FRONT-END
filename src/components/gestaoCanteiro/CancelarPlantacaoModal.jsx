import { useState } from "react";

import JanelaModal, {
    BotaoEnviar,
    RodapeModal,
} from "../espacos/JanelaModal.jsx";
import {
    AlertaErro,
} from "../gerais/CamposFormulario.jsx";

import { useAuth } from "../../context/AuthContext.jsx";
import {
    cancelarPlantacao
} from "../../services/plantacao.service.js";

export default function CancelarPlantacaoModal({ plantacao, aoFechar, aoCancelar }) {
    const { terminarSessao } = useAuth();
    const [aEnviar, setAEnviar] = useState(false);
    const [erro, setErro] = useState('');

    async function confirmar(evento) {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');

        try {
            const resposta = await cancelarPlantacao(plantacao.id);

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                setErro(
                    resposta.corpo.mensagem ??
                    'Não foi possível cancelar a plantação.',
                );
                return;
            }

            aoCancelar();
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
            titulo="Cancelar plantação"
            descricao={`Pretende cancelar a plantação de ${plantacao.cultura.nome}?`}
            tom="aviso"
        >
            <form onSubmit={confirmar}>
                <p className="text-sm text-secundario">
                    A plantação ficará cancelada e os dados serão preservados para consulta. Depois de cancelar, deixará de ser possível editar este registo.
                </p>

                <AlertaErro>{erro}</AlertaErro>

                <RodapeModal>
                    <button
                        type="button"
                        disabled={aEnviar}
                        onClick={aoFechar}
                        className="botao-secundario"
                    >
                        Voltar
                    </button>

                    <BotaoEnviar
                        aEnviar={aEnviar}
                        texto="Cancelar plantação"
                        textoAEnviar="A cancelar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
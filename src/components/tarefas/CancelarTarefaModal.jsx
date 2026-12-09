import { useState } from "react";

import JanelaModal, {
    BotaoEnviar,
    RodapeModal,
} from "../espacos/JanelaModal.jsx";
import {
    AlertaErro,
} from "../gerais/CamposFormulario.jsx";

export default function CancelarTarefaModal({ tarefa, aoFechar, aoGuardar, aoGuardado }) {
    const [aEnviar, setAEnviar] = useState(false);
    const [erro, setErro] = useState('');

    async function confirmar(evento) {
        evento.preventDefault();

        if(aEnviar) return;

        setAEnviar(true);
        setErro('');

        try {
            //Envia os valores através da função recebida da página.
            const falha = await aoGuardar();

            if (falha) {
                //mostra os erros no alerta geral
                setErro(
                    falha.mensagem ??
                    'Não foi possível cancelar a tarefa.',
                );
                return;
            }

            //avisa a página para fechar o modal e atualizar os dados apresentados
            aoGuardado();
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
            titulo="Cancelar tarefa"
            descricao={tarefa.descricao || 'Confirme o cancelamento.'}
            tom="aviso"
        >
            <form onSubmit={confirmar}>
                <p className="text-sm text-secundario">
                    A tarefa ficará cancelada. Os dados e os registos de execução serão preservados, mas deixará de ser possível editar ou registar trabalho.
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
                        texto="Cancelar tarefa"
                        textoAEnviar="A cancelar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import JanelaModal, { BotaoEnviar, RodapeModal } from "../espacos/JanelaModal.jsx";
import { AlertaErro } from "../gerais/CamposFormulario.jsx";

import { useAuth } from "../../context/AuthContext.jsx";
import { arquivarTalhao } from "../../services/talhao.service.js";

export default function ArquivarTalhaoModal({ talhao, aoFechar }) {
    const navigate = useNavigate();
    const { terminarSessao } = useAuth();

    const [aEnviar, setAEnviar] = useState(false);
    const [erro, setErro] = useState('');

    async function confirmar (evento) {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');

        try {
            const resposta = await arquivarTalhao(talhao.id);

            if(resposta.status === 401) {
                terminarSessao();
                return;
            }

            if(!resposta.ok) {
                setErro(
                    resposta.corpo.mensagem ??
                    'Não foi possível arquivar o talhão.',
                );
                return;
            }

            navigate(`/hortas/${talhao.idHorta}/talhoes`, {
                replace: true,
                state: {
                    mensagem: 'Talhão arquivado com sucesso.',
                },
            });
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
            titulo="Arquivar talhão"
            descricao={`Pretende arquivar ${talhao.nome}?`}
            tom="aviso"
        >
            <form onSubmit={confirmar}>
                <p className="text-sm text-secundario">
                    O talhão deixará de estar disponível para novas atribuições e a sua área deixará de contar para o limite da horta. Os registos associados serão preservados para consulta.
                </p>

                <AlertaErro>{erro}</AlertaErro>

                <RodapeModal>
                    <button
                        type="button"
                        onClick={aoFechar}
                        disabled={aEnviar}
                        className="botao-secundario"
                    >
                        Cancelar
                    </button>

                    <BotaoEnviar
                        aEnviar={aEnviar}
                        texto="Arquivar talhão"
                        textoAEnviar="A arquivar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
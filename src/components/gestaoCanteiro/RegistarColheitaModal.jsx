import { useState } from "react";

import JanelaModal, {
    BotaoEnviar,
    RodapeModal,
} from "../espacos/JanelaModal.jsx";
import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx"

import { useAuth } from "../../context/AuthContext.jsx";
import { registarColheita } from "../../services/plantacao.service.js";

const obterHoje = () =>
    new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Lisbon',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());

export default function RegistarColheitaModal({ plantacao, aoFechar, aoRegistar }) {
    const { terminarSessao } = useAuth();

    const [dataColheita, setDataColheita] = useState(obterHoje);
    const [aEnviar, setAEnviar] = useState(false);
    const [erro, setErro] = useState('');
    const [erros, setErros] = useState({});

    async function confirmar(evento) {
        evento.preventDefault();

        if (aEnviar) return;

        setAEnviar(true);
        setErro('');
        setErros({});

        try {
            const resposta = await registarColheita(plantacao.id, { dataColheita });

            if (resposta.status === 401) {
                terminarSessao();
                return;
            }

            if (!resposta.ok) {
                //Aqui, cada erro relacionado a um campo específico é mostrado junto ao respectivo campo
                const errosCampos = resposta.corpo.erros ?? {};
                setErros(errosCampos);

                //aqui, vem o erro de operação, que é no campo de alerta geral
                if (Object.keys(errosCampos).length === 0) {
                    setErro(
                        resposta.corpo.mensagem ??
                        'Não foi possível registar a colheita.',
                    );
                }

                return;
            }

            aoRegistar();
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
            titulo="Registar colheita"
            descricao={`Registe a colheita de ${plantacao.cultura.nome}.`}
        >
            <form onSubmit={confirmar}>
                <Campo
                    id="data-colheita"
                    label="Data efetiva de colheita *"
                    erro={erros.dataColheita}
                >
                    <input
                        id="data-colheita"
                        type="date"
                        required
                        value={dataColheita}
                        min={plantacao.dataPlantio?.slice(0, 10)}
                        max={obterHoje()}
                        disabled={aEnviar}
                        onChange={(evento) =>
                            setDataColheita(evento.target.value)
                        }
                        className={classesInput(erros.dataColheita)}
                        aria-invalid={Boolean(erros.dataColheita?.length)}
                        aria-describedby={
                            erros.dataColheita?.length
                            ? 'data-colheita-erro'
                            : undefined
                        }
                    />
                </Campo>

                <p className="mt-4 text-sm text-secundario">
                    Ao confirmar, a plantação ficará marcada como colhida.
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
                        texto="Registar colheita"
                        textoAEnviar="A registar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
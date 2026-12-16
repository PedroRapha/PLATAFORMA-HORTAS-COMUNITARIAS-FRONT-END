import { useId, useState } from "react";

import JanelaModal, {
    BotaoEnviar,
    RodapeModal,
} from "../gerais/JanelaModal.jsx";
import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx"

// O modal recolhe os dados; a página faz o pedido à API através de aoGuardar.
// Essa função devolve null em caso de sucesso ou um objeto com os erros.
// O mesmo modal serve para registar progresso ou concluir uma tarefa.
export default function ExecucaoTarefaModal({
    tarefa,
    concluir = false,
    aoFechar,
    aoGuardar,
    aoGuardado,
}) {
    const id = useId();

    const [descricao, setDescricao] = useState('');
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
            //Envia os valores através da função recebida da página.
            const falha = await aoGuardar({
                descricao: descricao.trim(),
                concluir,
            });

            if (falha) {
                //mostra os erros de validação junto aos campos
                const errosCampos = falha.erros ?? {};
                setErros(errosCampos);

                if (
                    falha.mensagem ||
                    Object.keys(errosCampos).length === 0
                ) {
                    //mostra os erros restantes no alerta geral
                    setErro(
                        falha.mensagem ??
                        'Não foi possível registar o trabalho.',
                    );
                }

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
            titulo={concluir ? 'Concluir tarefa' : 'Registar progresso'}
            descricao={tarefa.descricao || 'Registe o trabalho realizado.'}
        >
            <form onSubmit={confirmar}>
                <Campo
                    id={`${id}-descricao`}
                    label={
                        concluir
                            ? 'Descrição do trabalho concluído *'
                            : 'Descrição do trabalho realizado *'
                    }
                    erro={erros.descricao}
                >
                    <textarea
                        id={`${id}-descricao`}
                        required
                        rows={4}
                        maxLength={2000}
                        value={descricao}
                        disabled={aEnviar}
                        onChange={(evento) =>
                            setDescricao(evento.target.value)
                        }
                        className={classesInput(erros.descricao)}
                        aria-invalid={Boolean(erros.descricao?.length)}
                        aria-describedby={
                            erros.descricao?.length
                                ? `${id}-descricao-erro`
                                : undefined
                        }
                    />
                </Campo>

                <p className="mt-4 text-sm text-secundario">
                    {concluir
                        ? 'A tarefa ficará concluída e deixará de aceitar novos registos de execução.'
                        : 'A tarefa ficará em curso. Pode acrescentar outros registos antes de a concluir.'}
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
                        texto={
                            concluir
                                ? 'Concluir tarefa'
                                : 'Guardar progresso'
                        }
                        textoAEnviar="A guardar..."
                    />
                </RodapeModal>
            </form>
        </JanelaModal>
    );
}
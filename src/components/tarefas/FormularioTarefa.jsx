import { useId } from "react";

import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx";
import { tiposTarefa } from "./formatosTarefa.js";

// Formulário de apresentação partilhado pelos dois âmbitos.
// A página controla valores e envio; children insere zona e
// responsável sem duplicar os campos comuns.
export default function FormularioTarefa({
    valores,
    aoMudar,
    aoGuardar,
    aoCancelar,
    aEnviar = false,
    erros = {},
    erro = '',
    textoGuardar = 'Guardar tarefa',
    children,
    descricaoObrigatoria = false,
}) {
    {/* precaução para que cada componente tenha seu próprio id e as mensagens vão para o lugar certo */ }
    const id = useId();

    function guardar(evento) {
        evento.preventDefault();

        if (!aEnviar) aoGuardar();
    }

    return (
        <form onSubmit={guardar}>
            <section className="cartao mt-6">
                <h2 className="titulo-seccao">
                    Dados da tarefa
                </h2>

                <p className="mt-2 text-apoio text-secundario">
                    * Campos obrigatórios
                </p>

                <fieldset
                    disabled={aEnviar}
                    className="mt-6 space-y-5"
                >
                    {/* O children recebe os campos específicos de cada tipo de tarefa. */}
                    {children}

                    <div className="grid gap-5 md:grid-cols-2">
                        <Campo
                            id={`${id}-tipo`}
                            label="Tipo *"
                            erro={erros.tipoTarefa}
                        >
                            <select
                                id={`${id}-tipo`}
                                required
                                value={valores.tipoTarefa}
                                onChange={(evento) =>
                                    aoMudar({
                                        tipoTarefa: evento.target.value,
                                    })
                                }
                                className={classesInput(erros.tipoTarefa)}
                                aria-invalid={Boolean(erros.tipoTarefa?.length)}
                                aria-describedby={
                                    erros.tipoTarefa?.length
                                        ? `${id}-tipo-erro`
                                        : undefined
                                }
                            >
                                <option value="">Selecionar tipo</option>

                                {Object.entries(tiposTarefa).map(
                                    ([valor, texto]) => (
                                        <option key={valor} value={valor}>
                                            {texto}
                                        </option>
                                    ),
                                )}
                            </select>
                        </Campo>

                        <Campo
                            id={`${id}-data`}
                            label="Data e hora agendadas *"
                            erro={erros.dataAgendada}
                        >
                            <input
                                id={`${id}-data`}
                                type="datetime-local"
                                required
                                value={valores.dataAgendada}
                                onChange={(evento) =>
                                    aoMudar({
                                        dataAgendada: evento.target.value,
                                    })
                                }
                                className={classesInput(erros.dataAgendada)}
                                aria-invalid={Boolean(erros.dataAgendada?.length)}
                                aria-describedby={
                                    erros.dataAgendada?.length
                                        ? `${id}-data-erro`
                                        : undefined
                                }
                            />
                        </Campo>
                    </div>

                    <Campo
                        id={`${id}-descricao`}
                        label={`Descrição / Instruções${descricaoObrigatoria ? ' *' : ''}`}
                        erro={erros.descricao}
                    >
                        <textarea
                            id={`${id}-descricao`}
                            required={descricaoObrigatoria}
                            rows={4}
                            maxLength={2000}
                            value={valores.descricao}
                            onChange={(evento) =>
                                aoMudar({
                                    descricao: evento.target.value,
                                })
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
                </fieldset>

                <AlertaErro>{erro}</AlertaErro>
            </section>

            <div className="mt-6 flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={aEnviar}
                    className="botao-principal"
                >
                    {aEnviar ? 'A guardar...' : textoGuardar}
                </button>

                <button
                    type="button"
                    disabled={aEnviar}
                    onClick={aoCancelar}
                    className="botao-secundario"
                >
                    Cancelar
                </button>
            </div>
        </form>
    );
}
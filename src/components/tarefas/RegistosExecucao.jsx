import { formatarDataTarefa } from "./formatosTarefa.js";

// Apresenta as execuções preservadas e, quando existe,
// o cancelamento como evento final com a data guardada na tarefa.
export default function RegistosExecucao({ execucoes = [], canceladaEm = null }) {
    return (
        <section className="cartao mt-6">
            <h2 className="titulo-seccao">
                Histórico da tarefa
            </h2>

            {execucoes.length === 0 && !canceladaEm ? (
                <p className="mt-4 text-sm text-secundario">
                    Ainda não existem registos no histórico desta tarefa.
                </p>
            ) : (
                <ol className="mt-4 divide-y divide-contorno">
                    {execucoes.map((execucao) => (
                        <li
                            key={execucao.id}
                            className="grid gap-2 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"
                        >
                            <time
                                dateTime={execucao.data}
                                className="text-sm text-secundario"
                            >
                                {formatarDataTarefa(execucao.data)}
                            </time>

                            <div>
                                <p className="font-semibold">
                                    {execucao.utilizador?.nomeCompleto ?? 'Utilizador'}
                                </p>

                                <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                                    {execucao.descricao || 'Sem descrição'}
                                </p>
                            </div>
                        </li>
                    ))}

                    {canceladaEm && (
                        <li className="grid gap-2 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                            <time
                                dateTime={canceladaEm}
                                className="text-sm text-secundario"
                            >
                                {formatarDataTarefa(canceladaEm)}
                            </time>

                            <div>
                                <p className="font-semibold">
                                    Tarefa cancelada
                                </p>
                            </div>
                        </li>
                    )}
                </ol>
            )}
        </section>
    );
}
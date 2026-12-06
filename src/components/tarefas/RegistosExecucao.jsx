import { formatarDataTarefa } from "./formatosTarefa.js";

export default function RegistosExecucao({ execucoes = [] }) {
    return (
        <section className="cartao mt-6">
            <h2 className="titulo-seccao">
                Registos de execução
            </h2>

            {execucoes.length === 0 ? (
                <p className="mt-4 text-sm text-secundario">
                    Ainda não existe trabalho registado nesta tarefa.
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
                </ol>
            )}
        </section>
    );
}
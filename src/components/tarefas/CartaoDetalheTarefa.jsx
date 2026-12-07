import EstadoTarefa from "./EstadoTarefa.jsx";

import {
    tiposTarefa,
    formatarDataTarefa,
} from "./formatosTarefa.js";

export default function CartaoDetalheTarefa({ tarefa }) {
    const local =
        tarefa.talhao?.nome ??
        tarefa.zonaComum?.nome ??
        'Por indicar';

    return (
        <section className="cartao mt-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="titulo-seccao">
                    {tiposTarefa[tarefa.tipoTarefa] ?? tarefa.tipoTarefa}
                </h2>

                <EstadoTarefa estado={tarefa.estado} />
            </div>

            <dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <dt className="text-sm text-secundario">
                        {tarefa.talhao ? 'Talhão' : 'Zona comum'}
                    </dt>
                    <dd className="mt-1">{local}</dd>
                </div>

                <div>
                    <dt className="text-sm text-secundario">
                        Responsável
                    </dt>
                    <dd className="mt-1">
                        {tarefa.responsavel?.nomeCompleto ?? 'Por atribuir'}
                    </dd>
                </div>

                <div>
                    <dt className="text-sm text-secundario">
                        Criada por
                    </dt>
                    <dd className="mt-1">
                        {tarefa.autor?.nomeCompleto ?? 'Por atribuir'}
                    </dd>
                </div>

                <div>
                    <dt className="text-sm text-secundario">
                        Data agendada
                    </dt>
                    <dd className="mt-1">
                        {formatarDataTarefa(tarefa.dataAgendada)}
                    </dd>
                </div>

                <div>
                    <dt className="text-sm text-secundario">
                        Data de conclusão
                    </dt>
                    <dd className="mt-1">
                        {formatarDataTarefa(tarefa.dataConclusao)}
                    </dd>
                </div>

                {tarefa.estado === 'CANCELADA' && (
                    <div>
                        <dt className="text-sm text-secundario">
                            Cancelada em
                        </dt>
                        <dd className="mt-1">
                            {tarefa.canceladaEm
                                ?formatarDataTarefa(tarefa.canceladaEm)
                                : 'Não registado'}
                        </dd>
                    </div>
                )}

                <div className="sm:col-span-2 lg:col-span-3">
                    <dt className="text-sm text-secundario">
                        Descrição / Instruções
                    </dt>
                    <dd className="mt-1 whitespace-pre-wrap break-words">
                        {tarefa.descricao || 'Sem descrição'}
                    </dd>
                </div>
            </dl>
        </section>
    );
}
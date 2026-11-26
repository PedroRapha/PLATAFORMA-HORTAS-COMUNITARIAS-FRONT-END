import {
    estadosPlantacao,
    formatarDataPlantacao,
} from "./formatosPlantacao.js";

export default function CartaoDetalhePlantacao({ plantacao }) {
    const estado = estadosPlantacao[plantacao.estado];

    return (
        <section className="cartao mt-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <h2 className="titulo-seccao">
                    {plantacao.cultura.nome}
                </h2>

                <span
                    className={`rounded-full px-3 py-1 text-apoio ${estado.classes}`}
                >
                    {estado.texto}
                </span>
            </div>

            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                    <dt className="text-apoio text-secundario">Canteiro</dt>
                    <dd className="mt-2">{plantacao.canteiro.nome}</dd>
                </div>
                
                <div>
                    <dt className="text-apoio text-secundario">Quantidade registada</dt>
                    <dd className="mt-2">{plantacao.qnt ?? 'Por indicar'}</dd>
                </div>
            </dl>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
                <section className="rounded-controle bg-suave p-5">
                    <h3 className="font-semibold">Previsão</h3>

                    <dl className="mt-4 space-y-6">
                        <div>
                            <dt className="text-apoio text-secundario">
                                Plantacao prevista
                            </dt>
                            <dd className="mt-1">
                                {formatarDataPlantacao(plantacao.dataPlantioPrevista)}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-apoio text-secundario">
                                Colheita prevista
                            </dt>
                            <dd className="mt-1">
                                {formatarDataPlantacao(plantacao.dataColheitaPrevista)}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="rounded-controle border border-contorno p-5">
                    <h3 className="font-semibold">Realização</h3>

                    <dl className="mt-4 space-y-6">
                        <div>
                            <dt className="text-apoio text-secundario">
                                Plantação efetiva
                            </dt>
                            <dd className="mt-1">
                                {formatarDataPlantacao(plantacao.dataPlantio, 'Por registar')}
                            </dd>
                        </div>

                        <div>
                            <dt className="text-apoio text-secundario">
                                Colheita efetiva
                            </dt>
                            <dd className="mt-1">
                                {formatarDataPlantacao(plantacao.dataColheita, 'Por registar')}
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>
        </section>
    );
}
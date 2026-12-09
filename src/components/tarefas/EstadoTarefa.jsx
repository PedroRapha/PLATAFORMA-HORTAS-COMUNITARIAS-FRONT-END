import { estadosTarefa } from "./formatosTarefa.js";

export default function EstadoTarefa({ estado }) {
    const apresentacao = estadosTarefa[estado];

    if (!apresentacao) return null;

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-apoio ${apresentacao.classes}`}>
            {apresentacao.texto}
        </span>
    );
}
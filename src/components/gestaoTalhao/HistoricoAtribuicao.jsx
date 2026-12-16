const formatoData = new Intl.DateTimeFormat('pt-PT', {
    timeZone: 'Europe/Lisbon',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

const obterDia = (valor) => {
    const [dia, mes, ano] = formatoData.format(new Date(valor)).split('/');
    return `${ano}-${mes}-${dia}`;
};

export default function HistoricoAtribuicao({ atribuicao }) {
    const {
        candidatura,
        atribuidoEm,
        dataInicio,
        dataFim,
        situacao,
        renovacoes = [],
        canceladaEm,
        motivoCancelamento,
        motivoTermino,
    } = atribuicao;

    const utilizacaoComecou = situacao === 'EM_VIGOR' || situacao === 'TERMINADA';

    // Constrói a cronologia com as datas disponíveis e omite eventos
    // sem data. O início e o fim também decorrem da situação temporal;
    // não se trata de um log imutável de cada alteração.
    const eventos = [
        {
            id: 'submissao',
            titulo: 'Candidatura submetida',
            data: candidatura?.submetidoEm,
        },
        {
            id: 'aprovacao',
            titulo: 'Candidatura aprovada',
            data: candidatura?.avaliadoEm,
        },
        {
            id: 'atribuicao',
            titulo: 'Talhão atribuído',
            data: atribuidoEm,
        },
        {
            id: 'inicio',
            titulo: 'Utilização iniciada',
            data: utilizacaoComecou ? dataInicio : null,
        },
        ...renovacoes.map((renovacao) => ({
            id: `renovacao-${renovacao.id}`,
            titulo: 'Pedido de renovação submetido',
            data: renovacao.submetidoEm,
        })),
        ...renovacoes
            .filter((renovacao) => renovacao.estado === 'APROVADA' && renovacao.avaliadoEm)
            .map((renovacao) => ({
                id: `renovacao-${renovacao.id}-aprovacao`,
                titulo: 'Renovação aprovada',
                data: renovacao.avaliadoEm,
            })),
        {
            id: 'cancelamento',
            titulo: 'Atribuição cancelada',
            data: situacao === 'CANCELADA' ? canceladaEm : null,
            motivo: motivoCancelamento,
        },
        {
            id: 'termino',
            titulo: 'Utilização terminada',
            data: situacao === 'TERMINADA' ? dataFim : null,
            motivo: motivoTermino,
        },
    ]
        .filter((evento) => evento.data)
        .map((evento) => ({
            ...evento,
            dia: obterDia(evento.data),
        }))
        .sort((a, b) => a.dia.localeCompare(b.dia));

    if (eventos.length === 0) return null;

    return (
        <section className="cartao mt-6" aria-labelledby="titulo-historico-atribuicao">
            <h2 id="titulo-historico-atribuicao" className="titulo-seccao">
                Histórico
            </h2>

            <ol className="mt-4 divide-y divide-contorno">
                {eventos.map((evento) => (
                    <li key={evento.id} className="py-3">
                        <time dateTime={evento.dia} className="text-apoio text-secundario">
                            {formatoData.format(new Date(evento.data))}
                        </time>
                        <p className="mt-1 text-sm font-semibold">
                            {evento.titulo}
                        </p>
                        {evento.motivo && (
                            <p className="mt-1 whitespace-pre-line text-sm text-secundario">
                                {evento.motivo}
                            </p>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    );
}
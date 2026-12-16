import { useState } from 'react';

import {
    existeConflitoNoPeriodo,
} from '../../utils/periodosAtribuicao.js';

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const formatoMes = new Intl.DateTimeFormat('pt-PT', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

const formatoDia = new Intl.DateTimeFormat('pt-PT', {
    dateStyle: 'full',
    timeZone: 'UTC',
});

const dataUTC = (ano, mes, dia) => new Date(Date.UTC(ano, mes, dia));

export default function CalendarioIntervalo({
    inicio,
    inicioFixo = false,
    fim,
    hoje,
    dataMinima = '',
    // NOVO: o último dia que se pode escolher ("AAAA-MM-DD"). Vazio = sem limite (como antes).
    dataMaxima = '',
    periodosImpedidos = [],
    aoSelecionar,
    desativado,
    nomePeriodo = 'indisponibilidade',
    // O título do calendário. Por defeito fica como estava ("Período *");
    // nos filtros não há asterisco, porque o período não é obrigatório.
    legenda = 'Período *',
}) {
    const [mes, setMes] = useState(() =>
        new Date(`${inicio || hoje}T00:00:00.000Z`),
    );
    const [diaEmPrevisao, setDiaEmPrevisao] = useState('');

    const ano = mes.getUTCFullYear();
    const numeroMes = mes.getUTCMonth();
    const primeiroDia = dataUTC(ano, numeroMes, 1);
    const espacos = (primeiroDia.getUTCDay());
    const totalDias = dataUTC(ano, numeroMes + 1, 0).getUTCDate();

    const aEscolherFim = Boolean(inicio && (inicioFixo || !fim));

    const antesDaDataMinima = (dia) => Boolean(dataMinima && dia < dataMinima);

    // NOVO: os dias depois da data máxima também não se podem escolher
    const depoisDaDataMaxima = (dia) => Boolean(dataMaxima && dia > dataMaxima);

    const diaImpedido = (dia) => existeConflitoNoPeriodo(dia, dia, periodosImpedidos);

    // Impede escolher um fim cujo intervalo, desde o início selecionado,
    // atravesse um período ocupado, indisponível ou de pousio,
    // mesmo que o próprio dia de fim esteja livre.
    const selecaoImpedida = (dia) => {
        if (antesDaDataMinima(dia) || depoisDaDataMaxima(dia) || diaImpedido(dia)) return true;

        if (inicioFixo && dia < inicio) return true;

        return Boolean(
            aEscolherFim &&
            dia >= inicio &&
            existeConflitoNoPeriodo(inicio, dia, periodosImpedidos),
        );
    };

    const fimEmPrevisao =
        aEscolherFim &&
            diaEmPrevisao >= inicio &&
            !selecaoImpedida(diaEmPrevisao)
            ? diaEmPrevisao
            : '';

    const limite = fimEmPrevisao || fim;

    const escolherDia = (dia) => {
        if (desativado || selecaoImpedida(dia)) return;

        if (aEscolherFim && dia >= inicio) {
            aoSelecionar(inicio, dia);
        } else {
            aoSelecionar(dia, '');
        }
        setDiaEmPrevisao('');
    };

    const mudarMes = (passo) => {
        setMes(dataUTC(ano, numeroMes + passo, 1));
        setDiaEmPrevisao('');
    };

    const voltarAHoje = () => {
        const agora = new Date(`${hoje}T00:00:00.000Z`);

        setMes(
            dataUTC(
                agora.getUTCFullYear(),
                agora.getUTCMonth(),
                1,
            ),
        );

        setDiaEmPrevisao('');
    };

    return (
        <fieldset disabled={desativado} className="max-w-sm">
            <legend className="titulo-seccao">{legenda}</legend>

            <p className="mt-2 text-apoio text-secundario" aria-live="polite">
                {aEscolherFim
                    ? `Selecione o último dia de ${nomePeriodo}.`
                    : `Selecione o primeiro dia de ${nomePeriodo}.`}
            </p>

            <div className="mt-3 rounded-controle border border-contorno bg-superficie p-3">
                {/* Menu de navegação dos meses */}
                <div className="mb-3 flex items-center gap-1 sm:gap-2">
                    <button
                        type="button"
                        className="shrink-0 rounded-full border border-contorno px-2.5 py-1 text-xs font-medium text-secundario hover:bg-suave hover:text-principal focus-visible:outline-2 focus-visible:outline-principal"
                        aria-label="Hoje - voltar ao mês atual"
                        onClick={voltarAHoje}
                    >
                        Hoje
                    </button>

                    <button
                        type="button"
                        aria-label="Mês anterior"
                        className="grid size-8 shrink-0 place-items-center rounded-full text-xl leading-none text-secundario hover:bg-suave hover:text-principal focus-visible:outline-2 focus-visible:outline-principal"
                        onClick={() => mudarMes(-1)}
                    >
                        ‹
                    </button>

                    <button
                        type="button"
                        aria-label="Mês seguinte"
                        className="grid size-8 shrink-0 place-items-center rounded-full text-xl leading-none text-secundario hover:bg-suave hover:text-principal focus-visible:outline-2 focus-visible:outline-principal"
                        onClick={() => mudarMes(1)}
                    >
                        ›
                    </button>

                    <span className="flex-1 text-center text-base font-semibold capitalize text-texto" aria-live="polite">
                        {formatoMes.format(mes)}
                    </span>
                </div>

                {/* Grelha dos dias */}
                <div
                    className="grid grid-cols-7 gap-y-1 text-center"
                    onMouseLeave={() => setDiaEmPrevisao('')}
                >
                    {diasSemana.map((dia) => (
                        <span key={dia} className="text-apoio text-secundario">
                            {dia}
                        </span>
                    ))}

                    {Array.from({ length: espacos }, (_, i) => (
                        <span key={`espaco-${i}`} aria-hidden="true" />
                    ))}

                    {Array.from({ length: totalDias }, (_, i) => {
                        const data = dataUTC(ano, numeroMes, i + 1);
                        const dia = data.toISOString().slice(0, 10);

                        const impedido = diaImpedido(dia);
                        const naoSelecionavel = selecaoImpedida(dia);

                        const extremo = dia === inicio || dia === fim;

                        const selecionado = extremo || Boolean(fim && dia >= inicio && dia <= fim);
                        const noIntervalo = Boolean(limite && dia >= inicio && dia <= limite);

                        const motivo = antesDaDataMinima(dia)
                            ? 'Dia anterior à data mínima permitida.'
                            : depoisDaDataMaxima(dia)
                                ? 'Dia posterior à data máxima permitida.'
                                : impedido
                                    ? 'Dia impedido por ocupação, indisponibilidade ou pousio.'
                                    : naoSelecionavel
                                        ? 'O intervalo atravessa dias impedidos. Escolha outro início.'
                                        : '';

                        const cor = naoSelecionavel
                            ? 'cursor-not-allowed bg-fundo text-texto-desativado'
                            : extremo
                                ? 'bg-principal text-sobre-principal'
                                : noIntervalo
                                    ? 'bg-suave text-principal'
                                    : 'hover:bg-suave';
                        return (
                            <button
                                key={dia}
                                type="button"
                                aria-label={`${formatoDia.format(data)}${motivo ? `. ${motivo}` : ''}`}
                                aria-pressed={selecionado}
                                aria-disabled={naoSelecionavel}
                                aria-current={dia === hoje ? 'date' : undefined}
                                title={motivo || undefined}
                                className={`min-h-10 text-sm focus-visible:outline-2
                                    focus-visible:outline-principal ${cor}
                                    ${extremo ? 'rounded-controle font-semibold' : ''}`}
                                onMouseEnter={() => setDiaEmPrevisao(naoSelecionavel ? '' : dia)}
                                onFocus={() => setDiaEmPrevisao(naoSelecionavel ? '' : dia)}
                                onBlur={() => setDiaEmPrevisao('')}
                                onClick={() => escolherDia(dia)}
                            >
                                {i + 1}

                                {naoSelecionavel && (
                                    <span aria-hidden="true" className="ml-0.5">
                                        ×
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <p className="mt-2 text-apoio text-secundario" aria-live="polite">
                Início: {inicio || '-'} · Fim: {fim || '-'}
            </p>
        </fieldset>
    );
}
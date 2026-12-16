const soData = (valor) => valor.slice(0, 10);

const somarDias = (valor, quantidade) => {
    const data = new Date(`${soData(valor)}T00:00:00.000Z`);

    data.setUTCDate(data.getUTCDate() + quantidade);

    return data.toISOString().slice(0, 10);
};

// Prepara os impedimentos visuais: atribuições não canceladas
// alargadas pelo pousio e indisponibilidades ativas sem esse acréscimo.
// A confirmação definitiva do período continua no backend.
export const criarPeriodosImpedidos = (atribuicoes, indisponibilidades, diasPousio) => {
    const ocupacoes = atribuicoes
        .filter((atribuicao) => atribuicao.estado !== 'CANCELADA')
        .map((atribuicao) => ({
            inicio: somarDias(atribuicao.dataInicio, -diasPousio),
            fim: somarDias(atribuicao.dataFim, diasPousio),
        }));

    const indisponiveis = indisponibilidades
        .filter((item) => item.ativo)
        .map((item) => ({
            inicio: soData(item.dataInicio),
            fim: soData(item.dataFim),
        }));

    return [...ocupacoes, ...indisponiveis];
};

export const existeConflitoNoPeriodo = (inicio, fim, periodos) =>
    periodos.some(
        (periodo) =>
            periodo.inicio <= fim &&
            periodo.fim >= inicio,
    );
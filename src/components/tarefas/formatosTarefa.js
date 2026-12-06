export const tiposTarefa = {
    CULTIVO: 'Cultivo',
    REGA: 'Rega',
    MANUTENCAO: 'Manutenção',
    COLHEITA: 'Colheita',
    OUTRA: 'Outra',
};

export const estadosTarefa = {
    PLANEADA: {
        texto: 'Planeada',
        classes: 'bg-aviso-fundo text-aviso',
    },
    EM_CURSO: {
        texto: 'Em curso',
        classes: 'bg-suave text-principal',
    },
    CONCLUIDA: {
        texto: 'Concluída',
        classes: 'bg-sucesso-fundo text-sucesso',
    },
    CANCELADA: {
        texto: 'Cancelada',
        classes: 'bg-fundo text-secundario',
    },
};

const formatoDataHora = new Intl.DateTimeFormat('pt-PT', {
    timeZone: 'Europe/Lisbon',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

export const formatarDataTarefa = (data) =>
    data ? formatoDataHora.format(new Date(data)) : 'Por indicar';

export function dataTarefaParaInput(data) {
    if (!data) return '';

    //converte a data recebida para um objeto Date
    const valor = new Date(data);

    //ajusta a defasagem entre UTC e a hora local do dispositivo,
    // o que pode incluir o horário de verão, quando aplicável
    const local = new Date(
        valor.getTime() - valor.getTimezoneOffset() * 60_000,
    );

    return local.toISOString().slice(0, 16);
}

// Converte a hora local preenchida para um instante com fuso horário.
export const dataTarefaParaApi = (data) =>
    new Date(data).toISOString();
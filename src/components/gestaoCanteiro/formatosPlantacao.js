export const estadosPlantacao = {
    PLANEADA: {
        texto: 'Planeada',
        classes: 'bg-aviso-fundo text-aviso',
    },
    PLANTADA: {
        texto: 'Plantada',
        classes: 'bg-sucesso-fundo text-sucesso',
    },
    COLHIDA: {
        texto: 'Colhida',
        classes: 'bg-suave text-principal',
    },
    CANCELADA: {
        texto: 'Cancelada',
        classes: 'bg-suave text-secundario',
    },
};

//formata a data de um formato que estava na API e que é mais fácil para coisas como ordenar
// para um formato melhor de visualizar
export const formatarDataPlantacao = (data, vazio = 'Por Indicar') =>
    data ? data.slice(0, 10).split('-').reverse().join('/') : vazio;
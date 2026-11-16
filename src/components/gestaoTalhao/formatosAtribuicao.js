export const situacoesAtribuicao = {
    AGENDADA: { texto: 'Agendada', classes: 'bg-aviso-fundo text-aviso' },
    EM_VIGOR: { texto: 'Em vigor', classes: 'bg-sucesso-fundo text-sucesso' },
    TERMINADA: { texto: 'Terminada', classes: 'bg-suave text-secundario' },
    CANCELADA: { texto: 'Cancelada', classes: 'bg-suave text-secundario' },
};

export const formatarDataAtribuicao = (data) =>
    data.slice(0, 10).split('-').reverse().join('/');

//é preciso a própria variável devido à sutil diferença de texto
export const opcoesFiltroAtribuicao = [
    { valor: 'ATUAIS', texto: 'Agendadas e em vigor' },
    { valor: 'AGENDADA', texto: 'Agendadas' },
    { valor: 'EM_VIGOR', texto: 'Em vigor' },
    { valor: 'CANCELADA', texto: 'Canceladas' },
    { valor: 'TERMINADA', texto: 'Terminadas' },
    { valor: 'TODAS', texto: 'Todas' },
];
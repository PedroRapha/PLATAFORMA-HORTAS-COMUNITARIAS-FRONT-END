const ESTADOS = {
    DISPONIVEL: {
        texto: 'Disponível',
        classes: 'bg-sucesso-fundo text-sucesso',
    },
    OCUPADO: {
        texto: 'Ocupado',
        classes: 'bg-suave text-principal',
    },
    EM_DESCANSO: {
        texto: 'Em descanso',
        classes: 'bg-aviso-fundo text-aviso',
    },
    INDISPONIVEL: {
        texto: 'Indisponível',
        classes: 'bg-desativado text-secundario',
    },
    ARQUIVADO: {
        texto: 'Arquivado',
        classes: 'bg-desativado text-secundario',
    },
};

export default function EstadoTalhao({ estado }) {
    const mostraNomeDoEstado = ESTADOS[estado] ?? {
        texto: 'Estado desconhecido',
        classes: 'bg-desativado text-secundario',
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-apoio ${mostraNomeDoEstado.classes}`}
        >
            {mostraNomeDoEstado.texto}
        </span>
    )
}
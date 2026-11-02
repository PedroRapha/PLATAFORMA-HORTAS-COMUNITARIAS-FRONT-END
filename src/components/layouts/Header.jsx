import { usePapeis } from '../../context/PapelContext.jsx';
import {
    IconeMenu,
} from '../gerais/Icones.jsx';

export default function Header({ caminhoAtual, menuAberto, aoAbrirMenu }) {
    const { perfilAtual, papeis, aValidarPapeis, erroPapeis } = usePapeis();

    let etiqueta;

    switch (perfilAtual?.papel.abreviacao) {
        case 'ADM':
            etiqueta = 'Administração global';
            break;

        case 'GES':
            etiqueta = `Gestão • ${perfilAtual?.horta.nome}`;
            break;

        case 'COL':
            etiqueta = `Colaboração ativa • ${perfilAtual?.horta.nome}`;
            break;

        case 'UT':
            etiqueta = `${perfilAtual?.horta.nome}`;
            break;

        default:
            etiqueta = aValidarPapeis
                ? ' '
                : erroPapeis
                    ? 'Contexto indisponível'
                    : papeis.length > 0
                        ? 'Selecione um perfil'
                        : 'Sem participação ativa';
            break;
    }

    return (
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-contorno bg-superficie px-4 py-3 sm:px-8 sm:py-4">
            <div className="flex min-w-0 items-center gap-2">
                <button
                    type="button"
                    onClick={aoAbrirMenu}
                    className="-ml-2 rounded-controle p-2 text-texto hover:bg-suave lg:hidden"
                    aria-label="Abrir menu"
                    aria-expanded={menuAberto}
                >
                    <IconeMenu tamanho={20} />
                </button>
                <div className="min-w-0 leading-tight">
                    <p className="hidden truncate text-apoio text-secundario sm:block">
                        Plataforma de Gestão de Hortas Comunitárias
                    </p>
                    <p className="truncate text-sm font-semibold sm:mt-1">{caminhoAtual}</p>
                </div>
            </div>

            {/*Etiqueta com a informação do contexto*/}
            <span className="min-h-7 shrink-0 rounded-full bg-suave px-3 py-1 text-apoio text-secundario">
                {etiqueta}
            </span>

        </header>
    )
}
import {
  IconeMenu,
} from './Icones.jsx';

export default function Header({ caminhoAtual, etiqueta, utilizador, menuAberto, aoAbrirMenu }) {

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

            {etiqueta && (
                <span className="shrink-0 rounded-full bg-suave px-3 py-1 text-apoio text-secundario">
                    {etiqueta}
                </span>
            )}
        </header>
    )
}
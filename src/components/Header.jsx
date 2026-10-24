import {
  IconeMenu,
} from './Icones.jsx';

export default function Header({ caminhoAtual, etiqueta, utilizador, menuAberto, aoAbrirMenu }) {

    return (
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#D8DED6] bg-white px-4 py-3 sm:px-8 sm:py-4">
            <div className="flex min-w-0 items-center gap-2">
                <button
                    type="button"
                    onClick={aoAbrirMenu}
                    className="-ml-2 rounded-md p-2 text-[#3c4740] hover:bg-[#f3f6f1] lg:hidden"
                    aria-label="Abrir menu"
                    aria-expanded={menuAberto}
                >
                    <IconeMenu tamanho={20} />
                </button>
                <div className="min-w-0 leading-tight">
                    <p className="hidden truncate text-xs text-[#6b766d] sm:block">
                        Plataforma de Gestão de Hortas Comunitárias
                    </p>
                    <p className="truncate text-sm font-semibold sm:mt-1">{caminhoAtual}</p>
                </div>
            </div>

            {etiqueta && (
                <span className="shrink-0 rounded-full bg-[#eef1ec] px-3 py-1 text-xs text-[#5c685f]">
                    {etiqueta}
                </span>
            )}
        </header>
    )
}
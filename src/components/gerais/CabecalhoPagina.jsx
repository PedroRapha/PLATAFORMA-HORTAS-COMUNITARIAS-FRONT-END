// Cabeçalho partilhado: a página fornece dados, ações e conteúdo
// adicional por props/children. Não consulta a API nem decide
// as permissões dos botões apresentados.
export default function CabecalhoPagina({
    titulo,
    etiqueta,
    descricao,
    imagem,
    imagemAlt = '',
    acoes,
    children,
}) {
    return (
        <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
            <div
                className={
                    imagem
                        ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]'
                        : undefined
                }
            >
                <div className="min-w-0">
                    {etiqueta && (
                        <p className="text-apoio font-semibold uppercase tracking-wider text-principal">
                            {etiqueta}
                        </p>
                    )}

                    <h1 className="titulo-pagina mt-1 break-words sm:text-3xl">
                        {titulo}
                    </h1>

                    {descricao && (
                        <p className="mt-2 max-w-2xl text-sm text-secundario sm:text-base">
                            {descricao}
                        </p>
                    )}

                    {children}

                    {acoes && (
                        <div className="mt-6 flex flex-wrap gap-3">
                            {acoes}
                        </div>
                    )}
                </div>

                {imagem && (
                    <img
                        src={imagem}
                        alt={imagemAlt}
                        className="h-48 w-full rounded-controle object-cover lg:h-full lg:max-h-64"
                    />
                )}
            </div>
        </header>
    );
}
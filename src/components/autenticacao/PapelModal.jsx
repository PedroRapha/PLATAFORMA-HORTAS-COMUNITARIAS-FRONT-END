import { useEffect, useRef, useState } from 'react';
import { usePapeis } from '../../context/PapelContext.jsx';
import ErroPapeis from './ErroPapeis.jsx';

export default function PapelModal({ aberto, aoConfirmar, aoFechar }) {
    const dialogoRef = useRef(null);

    const { papeis, perfilAtual, aValidarPapeis, erroPapeis, selecionarPerfil } = usePapeis();

    const [idSelecionado, setIdSelecionado] = useState(null);

    useEffect(() => {
        if (!aberto) return;

        const dialog = dialogoRef.current;
        const overflowAnterior = document.body.style.overflow;

        setIdSelecionado(perfilAtual?.id ?? null);
        dialog.showModal();
        document.body.style.overflow = 'hidden';

        return () => {
            dialog.close();
            document.body.style.overflow = overflowAnterior;
        };
    }, [aberto, perfilAtual?.id]);

    function confirmar(evento) {
        evento.preventDefault();

        if (selecionarPerfil(idSelecionado)) {
            aoConfirmar();
        }
    }

    return (
        <dialog
            ref={dialogoRef}
            aria-labelledby="titulo-perfil"
            aria-describedby="descricao-perfil"
            onCancel={(evento) => {
                evento.preventDefault();
                aoFechar?.();
            }}
            className="
                fixed inset-0 m-auto
                max-h-[calc(100dvh-2rem)]
                w-[calc(100%-2rem)] max-w-lg
                overflow-y-auto rounded-cartao
                border border-contorno
                bg-superficie p-6 text-texto
                shadow-xl backdrop:bg-sobreposicao/30
            ">

            <h2 id="titulo-perfil" className="titulo-seccao">Escolher perfil</h2>

            <p id="descricao-perfil" className="mt-2 text-sm text-secundario">
                Escolha o perfil e a horta em que pretende operar.
            </p>

            {aValidarPapeis ? (
                <p role="status" className="mt-6 text-sm text-secundario">A carregar os perfis...</p>
            ) : erroPapeis ? (
                <ErroPapeis />
            ) : papeis.length === 0 ? (
                <div className="mt-6">
                    <p className="text-sm text-secundario">Ainda não tem participação ativa numa horta.</p>

                    <button
                        type="button"
                        onClick={aoConfirmar}
                        className="botao-principal mt-5 w-full"
                    >
                        Continuar para área pessoal
                    </button>
                </div>
            ) : (
                <form onSubmit={confirmar} className="mt-6">
                    <fieldset className="space-y-3">
                        <legend className="sr-only">Perfis disponíveis</legend>

                        {papeis.map((perfil) => (
                            <label key={perfil.id} className={`
                                flex cursor-pointer items-center gap-3 rounded-cartao border p-4 focus-within:ring-2 focus-within:ring-principal/30
                                ${idSelecionado === perfil.id
                                    ? 'border-principal bg-suave'
                                    : 'border-contorno hover:bg-suave'
                                }`}>
                                <input
                                    type="radio"
                                    name="perfil"
                                    value={perfil.id}
                                    checked={idSelecionado === perfil.id}
                                    onChange={() => setIdSelecionado(perfil.id)}
                                    className="accent-principal"
                                />

                                <span>
                                    <span className="block text-sm font-semibold">{perfil.papel.nome}</span>

                                    <span className="mt-1 block text-apoio text-secundario">{perfil.horta?.nome ?? ''}</span>
                                </span>
                            </label>
                        ))}
                    </fieldset>

                    <button
                        type="submit"
                        disabled={idSelecionado === null}
                        className="botao-principal mt-6 w-full"
                    >
                        Continuar com este perfil
                    </button>
                </form>
            )}

            {aoFechar && (
                <button
                    type="button"
                    onClick={aoFechar}
                    className="botao-secundario mt-3 w-full"
                >
                    Cancelar
                </button>
            )}
        </dialog>
    );
}
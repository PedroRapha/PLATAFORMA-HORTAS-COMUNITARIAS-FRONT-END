import { useEffect, useRef, useState } from 'react';
import { usePapeis } from '../context/PapelContext.jsx';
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
                overflow-y-auto rounded-xl
                border border-[#D8DED6]
                bg-white p-6 text-[#1f2a22]
                shadow-xl backdrop:bg-black/30
            ">

            <h2 id="titulo-perfil" className="text-xl font-semibold">Escolher perfil</h2>

            <p id="descricao-perfil" className="mt-2 text-sm text-[#5c685f]">
                Escolha o perfil e a horta em que pretende operar.
            </p>

            {aValidarPapeis ? (
                <p role="status" className="mt-6 text-sm text-[#5c685f]">A carregar os perfis...</p>
            ) : erroPapeis ? (
                <ErroPapeis />
            ) : papeis.length === 0 ? (
                <div className="mt-6">
                    <p className="text-sm text-[#5c685f]">Ainda não tem participação ativa numa horta.</p>

                    <button
                        type="button"
                        onClick={aoConfirmar}
                        className="mt-5 w-full rounded-md bg-[#3f6b4c] px-4 py-3 font-semibold text-white hover:bg-[#355c41]"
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
                                flex cursor-pointer items-center gap-3 rounded-lg border p-4 focus-within:ring-2 focus-within:ring-[#3f6b4c]/30
                                ${idSelecionado === perfil.id
                                    ? 'border-[#3f6b4c] bg-[#e7eee4]'
                                    : 'border-[#D8DED6] hover:bg-[#f3f6f1]'
                                }`}>
                                <input
                                    type="radio"
                                    name="perfil"
                                    value={perfil.id}
                                    checked={idSelecionado === perfil.id}
                                    onChange={() => setIdSelecionado(perfil.id)}
                                    className="accent-[#3f6b4c]"
                                />

                                <span>
                                    <span className="block text-sm font-semibold">{perfil.papel.nome}</span>

                                    <span className="mt-1 block text-xs text-[#5c685f]">{perfil.horta?.nome ?? 'Administração da Plataforma'}</span>
                                </span>
                            </label>
                        ))}
                    </fieldset>

                    <button
                        type="submit"
                        disabled={idSelecionado === null}
                        className="mt-6 w-full rounded-md bg-[#3f6b4c] px-4 py-3  text-sm font-semibold text-white hover:bg-[#355c41] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Continuar com este perfil
                    </button>
                </form>
            )}

            {aoFechar && (
                <button
                    type="button"
                    onClick={aoFechar}
                    className="mt-3 w-full rounded-md py-2 text-sm text-[#5c685f] hover:bg-[#f3f6f1]"
                >
                    Cancelar
                </button>
            )}
        </dialog>
    );
}
import { useAuth } from '../../context/AuthContext';
import { usePapeis } from '../../context/PapelContext';

export default function ErroPapeis() {
    const { terminarSessao } = useAuth();
    const { erroPapeis, recarregarPapeis } = usePapeis();

    if (!erroPapeis) return null;

    return (
        <div className="mt-6">
            <p role="alert" className="rounded-controle bg-erro-fundo p-4 text-sm text-erro">
                {erroPapeis}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={recarregarPapeis}
                    className="botao-principal"
                >
                    Tentar novamente
                </button>

                <button
                    type="button"
                    onClick={terminarSessao}
                    className="botao-secundario"
                >
                    Terminar Sessão
                </button>
            </div>
        </div>
    );
}
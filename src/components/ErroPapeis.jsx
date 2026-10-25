import { useAuth } from '../context/AuthContext';
import { usePapeis } from '../context/PapelContext';

export default function ErroPapeis() {
    const { terminarSessao } = useAuth();
    const { erroPapeis, recarregarPapeis } = usePapeis();

    if (!erroPapeis) return null;

    return (
        <div className="mt-6">
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {erroPapeis}
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={recarregarPapeis}
                    className="rounded-md bg-[#3f6b4c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#355c41]"
                >
                    Tentar novamente
                </button>

                <button
                    type="button"
                    onClick={terminarSessao}
                    className="rounded-md border border-[#D8DED6] px-4 py-2.5 text-sm text-[#5c685f] hover:bg-[#f3f6f1]"
                >
                    Terminar Sessão
                </button>
            </div>
        </div>
    );
}
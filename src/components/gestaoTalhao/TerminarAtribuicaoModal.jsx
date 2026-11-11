import { useEffect, useRef, useState } from "react";

import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx";

import {
    terminarAtribuicao,
} from "../../services/atribuicao.service.js";

export default function TerminarAtribuicaoModal({
    atribuicao,
    talhao,
    aoFechar,
    aoTerminar,
    aoSessaoExpirada,
}) {
    const dialogo = useRef(null);
    const aEnviar = useRef(false);

    const [motivo, setMotivo] = useState('');
    const [erroMotivo, setErroMotivo] = useState([]);
    const [erro, setErro] = useState('');
    const [aGuardar, setAGuardar] = useState(false);

    useEffect(() => {
        const elemento = dialogo.current;
        const overflowAnterior = document.body.style.overflow;

        elemento.showModal();
        document.body.style.overflow = 'hidden';

        return () => {
            if (elemento.open) elemento.close();
            document.body.style.overflow = overflowAnterior;
        };
    }, []);

    function fechar() {
        if (!aEnviar.current) aoFechar();
    }

    async function confirmar(evento) {
        evento.preventDefault();
        if (aEnviar.current) return;

        const motivoLimpo = motivo.trim();

        setErro('');
        setErroMotivo([]);

        if (!motivoLimpo) {
            setErroMotivo(['Indique o motivo do término.']);
            return;
        }

        aEnviar.current = true;
        setAGuardar(true);

        try {
            const { ok, status, corpo } = await terminarAtribuicao(
                atribuicao.id,
                motivoLimpo,
            );

            if (status === 401) {
                aoSessaoExpirada();
                return;
            }

            if (!ok) {
                const errosMotivo = corpo.erros?.motivo;

                if (errosMotivo?.length) {
                    setErroMotivo(errosMotivo);
                } else {
                    setErro(
                        corpo?.mensagem ??
                        'Não foi possível terminar a utilização.',
                    );
                }

                return;
            }

            aoTerminar();
        } catch {
            setErro('Não foi possível ligar ao servidor.');
        } finally {
            aEnviar.current = false;
            setAGuardar(false);
        }
    }

    return (
        <dialog
            ref={dialogo}
            aria-labelledby="titulo-terminar-atribuicao"
            aria-describedby="descricao-terminar-atribuicao"
            onCancel={(evento) => {
                evento.preventDefault();
                fechar();
            }}
            className="
                fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-cartao
                border border-contorno bg-superficie p-6 text-texto shadow-xl backdrop:bg-sobreposicao/30
            "
        >
            <h2 id="titulo-terminar-atribuicao" className="titulo-seccao">
                Terminar utilização
            </h2>

            <p id="descricao-terminar-atribuicao" className="mt-2 text-sm text-secundario">
                A utilização de {talhao.nome} por {' '} {atribuicao.utilizador.nomeCompleto} será terminada.
                Hoje conta como o último dia de utilização.
            </p>

            <form onSubmit={confirmar} className="mt-6 space-y-4">
                <Campo
                    id="motivo-termino"
                    label="Motivo de término *"
                    erro={erroMotivo}
                >
                    <textarea
                        id="motivo-termino"
                        value={motivo}
                        onChange={(evento) => setMotivo(evento.target.value)}
                        rows={4}
                        maxLength={1000}
                        required
                        disabled={aGuardar}
                        className={classesInput(erroMotivo.length > 0)}
                        aria-invalid={erroMotivo.length > 0}
                        aria-describedby={erroMotivo.length ? 'motivo-termino-erro' : undefined}
                    />
                </Campo>

                <AlertaErro>{erro}</AlertaErro>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        className="botao-principal"
                        disabled={aGuardar}
                    >
                        {aGuardar ? 'A terminar...' : 'Confirmar término'}
                    </button>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={fechar}
                        disabled={aGuardar}
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </dialog>
    );
}
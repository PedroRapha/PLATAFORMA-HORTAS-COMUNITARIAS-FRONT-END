import { useEffect, useRef, useState } from "react";

import {
    AlertaErro,
    Campo,
    classesInput,
} from "../gerais/CamposFormulario.jsx";

import {
    terminarAtribuicao,
    cancelarAtribuicao,
} from "../../services/atribuicao.service.js";

export default function TerminarAtribuicaoModal({
    atribuicao,
    talhao,
    aoFechar,
    aoConfirmar,
    aoSessaoExpirada,
    acao = 'terminar',
}) {
    const dialogo = useRef(null);
    const aEnviar = useRef(false);

    const [motivo, setMotivo] = useState('');
    const [erroMotivo, setErroMotivo] = useState([]);
    const [erro, setErro] = useState('');
    const [aGuardar, setAGuardar] = useState(false);

    const eCancelamento = acao === 'cancelar';
    const executarAcao = eCancelamento ? cancelarAtribuicao : terminarAtribuicao;
    const nomeUtilizador = atribuicao.utilizador.nomeCompleto;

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
            setErroMotivo(['Indique o motivo da operação.']);
            return;
        }

        aEnviar.current = true;
        setAGuardar(true);

        try {
            const { ok, status, corpo } = await executarAcao(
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
                        corpo?.mensagem ?? (
                            eCancelamento
                                ? 'Não foi possível cancelar a utilização.'
                                : 'Não foi possível terminar a utilização.'
                        ),
                    );
                }

                return;
            }

            aoConfirmar();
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
                {eCancelamento ? 'Cancelar atribuição' : 'Terminar utilização'}
            </h2>

            <p id="descricao-terminar-atribuicao" className="mt-2 text-sm text-secundario">
                {eCancelamento
                    ? `A atribuição do talhão ${talhao.nome} a ${nomeUtilizador} será cancelada. O período reservado ficará livre, sem gerar pousio.`
                    : `A utilização do talhão ${talhao.nome} por ${nomeUtilizador} será terminada. Hoje conta como o último dia de utilização.`}
            </p>

            <form onSubmit={confirmar} className="mt-6 space-y-4">
                <Campo
                    id="motivo-termino"
                    label={eCancelamento
                        ? 'Motivo do cancelamento *'
                        : 'Motivo do término *'}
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
                        {aGuardar
                            ? 'A terminar...'
                            : eCancelamento
                                ? 'Confirmar cancelamento'
                                : 'Confirmar término'}
                    </button>

                    <button
                        type="button"
                        className="botao-secundario"
                        onClick={fechar}
                        disabled={aGuardar}
                    >
                        Voltar
                    </button>
                </div>
            </form>
        </dialog>
    );
}
import { useEffect, useState } from "react";

import AppLayout from "../components/layouts/AppLayout.jsx";
import {
    AlertaErro,
    Campo,
    classesInput,
} from "../components/gerais/CamposFormulario.jsx"
import CabecalhoPagina from "../components/gerais/CabecalhoPagina.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { listarMinhasAtribuicoes } from "../services/atribuicao.service.js";
import CartaoAtribuicao from "../components/gestaoTalhao/CartaoAtribuicao.jsx";
import { opcoesFiltroAtribuicao } from "../components/gestaoTalhao/formatosAtribuicao.js";

export default function MinhasAtribuicoes() {
    const { terminarSessao } = useAuth();
    const [filtro, setFiltro] = useState('ATUAIS');
    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let aceitarResposta = true;

        async function carregar() {
            try {
                const { ok, status, corpo } = await listarMinhasAtribuicoes();

                if (!aceitarResposta) return;

                if (status === 401) {
                    terminarSessao();
                    return;
                }

                if (!ok) {
                    throw new Error(corpo.mensagem ?? 'Não foi possível consultar as suas atribuições.');
                }

                const lista = corpo.dados?.atribuicoes;

                if (!Array.isArray(lista)) throw new Error('A resposta das atribuições é inválida.');

                setResultado({ lista, erro: '' });
            } catch (erro) {
                if (aceitarResposta) {
                    setResultado({
                        lista: [],
                        erro: erro.message ?? 'Não foi possível ligar ao servidor.',
                    });
                }
            }
        }

        carregar();

        return () => {
            aceitarResposta = false;
        };
    }, [tentativa, terminarSessao]);

    const atribuicoes = resultado?.lista ?? [];

    const visiveis = atribuicoes.filter(({ situacao }) => {
        if (filtro === 'TODAS') return true;
        if (filtro === 'ATUAIS') return situacao === 'AGENDADA' || situacao === 'EM_VIGOR';

        return situacao === filtro;
    });

    return (
        <AppLayout caminhoAtual="Minhas atribuições">
            <CabecalhoPagina
                titulo="Minhas atribuições"
                descricao="Consulte as suas atribuições de talhões, acompanhe os períodos de utilização e aceda aos respetivos detalhes."
            />

            {!resultado ? (
                <p role="status" className="mt-6 text-sm text-secundario">
                    A carregar as suas atribuições...
                </p>
            ) : resultado.erro ? (
                <>
                    <AlertaErro>{resultado.erro}</AlertaErro>
                    <button
                        type="button"
                        className="botao-secundario mt-4"
                        onClick={() => {
                            setResultado(null);
                            setTentativa((valor) => valor + 1)
                        }}
                    >
                        Tentar novamente
                    </button>
                </>
            ) : (
                <>
                    {atribuicoes.length > 0 && (
                        <div className="mt-6 max-w-xs">
                            <Campo id="filtro-minhas-atribuicoes" label="Situação da atribuição">
                                <select
                                    id="filtro-minhas-atribuicoes"
                                    value={filtro}
                                    onChange={(evento) => setFiltro(evento.target.value)}
                                    className={classesInput()}
                                >
                                    {opcoesFiltroAtribuicao.map(({ valor, texto }) => (
                                        <option key={valor} value={valor}>
                                            {texto}
                                        </option>
                                    ))}
                                </select>
                            </Campo>
                        </div>
                    )}

                    {visiveis.length === 0 ? (
                        <p role="status" className="mt-6 text-sm text-secundario">
                            {atribuicoes.length === 0
                                ? '	Ainda não tem atribuições.'
                                : 'Não há atribuições para o filtro selecionado.'}
                        </p>
                    ) : (
                        <ul className="mt-6 grid gap-4 xl:grid-cols-2">
                            {visiveis.map((atribuicao) => (
                                <li key={atribuicao.id}>
                                    <CartaoAtribuicao
                                        atribuicao={atribuicao}
                                        destino={`/hortas/${atribuicao.talhao.idHorta}/talhoes/${atribuicao.talhao.id}`}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </AppLayout>
    );
}
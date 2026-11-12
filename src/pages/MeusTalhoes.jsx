import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import {
    AlertaErro,
    Campo,
    classesInput,
} from "../components/gerais/CamposFormulario.jsx"
import { useAuth } from "../context/AuthContext.jsx";
import { listarMinhasAtribuicoes } from "../services/atribuicao.service.js";

const situacoes = {
    AGENDADA: { texto: 'Agendada', classes: 'bg-aviso-fundo text-aviso' },
    EM_VIGOR: { texto: 'Em vigor', classes: 'bg-sucesso-fundo text-sucesso' },
    TERMINADA: { texto: 'Terminada', classes: 'bg-suave text-secundario' },
};

const mostrarData = (valor) => valor.slice(0, 10).split('-').reverse().join('/');

export default function MeusTalhoes() {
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
                    throw new Error(corpo.mensagem ?? 'Não foi possível consultar os seus talhões.');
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
        <AppLayout caminhoAtual="Meus talhões">
            <h1 className="titulo-pagina">Meus talhões</h1>
            <p className="mt-2 text-secundario">
                Consulte os seus talhões e os respetivos períodos de utilização.
            </p>

            {!resultado ? (
                <p role="status" className="mt-6 text-sm text-secundario">
                    A carregar os seus talhões...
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
                            <Campo id="filtro-meus-talhoes" label="Situação">
                                <select
                                    id="filtro-meus-talhoes"
                                    value={filtro}
                                    onChange={(evento) => setFiltro(evento.target.value)}
                                    className={classesInput()}
                                >
                                    <option value="ATUAIS">Agendadas e em vigor</option>
                                    <option value="AGENDADA">Agendadas</option>
                                    <option value="EM_VIGOR">Em vigor</option>
                                    <option value="TERMINADA">Terminadas</option>
                                    <option value="TODAS">Todas</option>
                                </select>
                            </Campo>
                        </div>
                    )}

                    {visiveis.length === 0 ? (
                        <p role="status" className="mt-6 text-sm text-secundario">
                            {atribuicoes.length === 0
                                ? 'Ainda não tem talhões atribuídos.'
                                : 'Não há atribuições para o filtro selecionado.'}
                        </p>
                    ) : (
                        <ul className="mt-6 grid gap-4 xl:grid-cols-2">
                            {visiveis.map((atribuicao) => {
                                const { talhao } = atribuicao;
                                const situacao = situacoes[atribuicao.situacao];

                                return (
                                    <li key={atribuicao.id} className="cartao">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <h2 className="titulo-seccao">{talhao.nome}</h2>
                                                <p className="mt-1 text-sm text-secundario">
                                                    {talhao.horta.nome}
                                                </p>
                                            </div>

                                            <span className={`rounded-full px-3 py-1 text-sm ${situacao.classes}`}>
                                                {situacao.texto}
                                            </span>
                                        </div>

                                        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <dt className="text-secundario">Inicio</dt>
                                                <dd>{mostrarData(atribuicao.dataInicio)}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-secundario">Último dia</dt>
                                                <dd>{mostrarData(atribuicao.dataFim)}</dd>
                                            </div>
                                        </dl>

                                        <Link
                                            to={`/candidaturas/${atribuicao.idCandidatura}`}
                                            className="mt-4 inline-block text-sm font-semibold text-principal hover:underline"
                                        >
                                            Ver candidatura
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}
        </AppLayout>
    );
}
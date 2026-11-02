import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import AppLayout from '../components/layouts/AppLayout.jsx';
import EstadoTalhao from '../components/gestaoTalhao/EstadoTalhao.jsx';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';

import { obterHorta } from '../services/horta.service.js';
import { listarTalhoesPorHorta } from '../services/talhao.service.js';

export default function TalhoesHorta() {
    const { idHorta } = useParams();
    const { terminarSessao } = useAuth();
    const { perfilAtual } = usePapeis();

    const [resultado, setResultado] = useState(null);
    const [tentativa, setTentativa] = useState(0);

    const papel = perfilAtual?.papel?.abreviacao;

    //decide a apresentação. A autorização real continua no back-end
    const podeGerir = 
        papel === 'ADM' ||
        (
            papel === 'GES' &&
            Number(perfilAtual?.horta?.id) === Number(idHorta)
        );

    useEffect(() => {
        let aceitaResultado = true;

        const carregar = async () => {
            try {
                const [respostaHorta, respostaTalhoes] = await Promise.all([
                    obterHorta(idHorta),
                    listarTalhoesPorHorta(idHorta),
                ]);

                if (!aceitaResultado) return;

                if (respostaHorta.status === 401 || respostaTalhoes.status === 401) {
                    terminarSessao();
                    return;
                }

                const falha = !respostaHorta.ok
                    ? respostaHorta
                    : !respostaTalhoes.ok
                        ? respostaTalhoes
                        : null;

                if (falha) {
                    setResultado({
                        idHorta,
                        erro: falha.corpo.mensagem ?? 'Não foi possível carregar os talhões.',
                    });
                    return;
                }

                setResultado({
                    idHorta,
                    horta: respostaHorta.corpo.dados.horta,
                    talhoes: respostaTalhoes.corpo.dados.talhoes,
                });
            } catch {
                if (aceitaResultado) {
                    setResultado({
                        idHorta,
                        erro: 'Não foi possível ligar ao servidor.',
                    });
                }
            }
        };

        carregar();

        return () => {
            aceitaResultado = false;
        };
    }, [idHorta, tentativa, terminarSessao]);

    //evita mostrar dados da horta anterior se o endereço mudar
    const atual = resultado?.idHorta === idHorta ? resultado : null;

    return (
        <AppLayout caminhoAtual="Talhões">
            <Link
                to={`/hortas/${idHorta}`}
                className="font-semibold text-principal hover:underline"
            >
                ← Voltar à horta
            </Link>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="titulo-pagina">Talhões</h1>
                    <p className="mt-2 text-secundario">
                        {atual?.horta?.nome ?? '...'}
                    </p>
                </div>

                {podeGerir && (
                    <Link
                        to={`/hortas/${idHorta}/talhoes/novo`}
                        className="botao-principal"
                    >
                        Registar novo talhão
                    </Link>
                )}
            </div>

            {!atual && (
                <p className="mt-6 text-secundario" role="status">
                    A carregar os talhões...
                </p>
            )}

            <AlertaErro>{atual?.erro}</AlertaErro>

            {atual?.erro && (
                <button
                    type="button"
                    className="botao-secundario mt-4"
                    onClick={() => {
                        setResultado(null);
                        setTentativa((valor) => valor + 1);
                    }}
                >
                    Tentar novamente
                </button>
            )}

            {atual?.talhoes?.length === 0 && (
                <section className="cartao mt-6">
                    <p>Esta horta ainda não tem talhões.</p>
                </section>
            )}

            {atual?.talhoes?.length > 0 && (
                <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    {atual.talhoes.map((esteTalhao) => (
                        <li key={esteTalhao.id}>
                            <article className="cartao h-full">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h2 className="titulo-seccao">
                                        {esteTalhao.nome}
                                    </h2>
                                    <EstadoTalhao estado={esteTalhao.estado} />
                                </div>

                                <p className="mt-6">
                                    Área: {Number(esteTalhao.area).toLocaleString('pt-PT')} m²
                                </p>

                                <p className="mt-2 text-sm text-secundario">
                                    Período mínimo de pousio: {esteTalhao.diasPousio} dias
                                </p>

                                <Link
                                    to={`/hortas/${idHorta}/talhoes/${esteTalhao.id}`}
                                    className="botao-secundario mt-6"
                                >
                                    Ver detalhes
                                </Link>
                            </article>
                        </li>
                    ))}
                </ul>
            )}
        </AppLayout>
    );
}
import { Link, useLocation, useParams } from 'react-router-dom';
import { useState } from 'react';

import SeccaoIndisponibilidades from '../components/gerais/SeccaoIndisponibilidades.jsx';

import AppLayout from '../components/layouts/AppLayout.jsx';
import EstadoTalhao from '../components/gestaoTalhao/EstadoTalhao.jsx';
import CartaoCanteiro from '../components/gestaoTalhao/CartaoCanteiro.jsx';
import AtribuirTalhaoModal from '../components/gestaoTalhao/AtribuirTalhaoModal.jsx';

import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import useDadosTalhao from '../hooks/useDadosTalhao.js';

const formatarArea = (area) =>
    `${Number(area).toLocaleString('pt-PT')} m²`;

export default function DetalheTalhao() {
    const { terminarSessao } = useAuth();
    const { idHorta, idTalhao } = useParams();
    const location = useLocation();
    const { perfilAtual } = usePapeis();

    const [atribuicaoAberta, setAtribuicaoAberta] = useState(false);
    const [mensagemAtribuicao, setMensagemAtribuicao] = useState('');

    const { horta, talhao, erro, aCarregar, tentarNovamente } = useDadosTalhao(idHorta, idTalhao);

    const papel = perfilAtual?.papel?.abreviacao;

    const podeGerir =
        papel === 'ADM' ||
        (
            papel === 'GES' &&
            Number(perfilAtual?.horta?.id) === Number(idHorta)
        );

    const canteiros = talhao?.canteiros ?? [];

    const ativos = canteiros.filter(
        (canteiro) => canteiro.estado === 'ATIVO',
    );

    const areaIndicada = ativos.reduce(
        (total, canteiro) => total + Number(canteiro.area ?? 0),
        0,
    );

    return (
        <AppLayout caminhoAtual={talhao?.nome ?? 'Talhão'}>
            <Link
                to={`/hortas/${idHorta}/talhoes`}
                className="font-semibold text-principal hover:underline"
            >
                ← Voltar aos talhões
            </Link>

            <h1 className="titulo-pagina mt-6">
                {talhao?.nome ?? 'Talhão'}
            </h1>

            <p className="mt-2 text-secundario">
                {horta?.nome ?? ''}
            </p>

            {aCarregar && (
                <p className="mt-6" role="status">
                    A carregar o talhão...
                </p>
            )}

            <AlertaErro>{erro}</AlertaErro>

            {erro && (
                <button
                    type="button"
                    onClick={tentarNovamente}
                    className="botao-secundario mt-4"
                >
                    Tentar novamente
                </button>
            )}

            {talhao && (
                <>
                    <AlertaSucesso>
                        {location.state?.mensagem}
                    </AlertaSucesso>

                    <section className="cartao mt-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="titulo-seccao">
                                Informações do talhão
                            </h2>

                            {podeGerir && (
                                <Link
                                    to={`/hortas/${idHorta}/talhoes/${idTalhao}/editar`}
                                    className="botao-secundario"
                                >
                                    Editar dados
                                </Link>
                            )}
                        </div>

                        <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                            <div>
                                <dt className="text-apoio text-secundario">
                                    Área total
                                </dt>
                                <dd className="mt-2">
                                    {formatarArea(talhao.area)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-apoio text-secundario">
                                    Período mínimo de pousio
                                </dt>
                                <dd className="mt-2">
                                    {talhao.diasPousio} dias
                                </dd>
                            </div>

                            <div>
                                <dt className="text-apoio text-secundario">
                                    Estado
                                </dt>
                                <dd className="mt-2">
                                    <EstadoTalhao estado={talhao.estado} />
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {podeGerir && (
                        <section className='cartao mt-6'>
                            <div className='flex flex-wrap items-center justify-between gap-4'>
                                <div>
                                    <h2 className='titulo-seccao'>Atribuições</h2>

                                    <p className='mt-2 text-sm text-secundario'>
                                        Atribua este talhão a um candidato aprovado.
                                    </p>
                                </div>

                                <button
                                    type='button'
                                    className='botao-secundario'
                                    onClick={() => {
                                        setMensagemAtribuicao('');
                                        setAtribuicaoAberta(true);
                                    }}
                                >
                                    Atribuir talhão
                                </button>
                            </div>

                            <AlertaSucesso>{mensagemAtribuicao}</AlertaSucesso>

                            {atribuicaoAberta && (
                                <AtribuirTalhaoModal
                                    key={talhao.id}
                                    talhao={talhao}
                                    aoFechar={() => setAtribuicaoAberta(false)}
                                    aoSessaoExpirada={terminarSessao}
                                    aoGuardar={() => {
                                        setAtribuicaoAberta(false);
                                        setMensagemAtribuicao('Atribuição registada com sucesso.');
                                    }}
                                />
                            )}
                        </section>
                    )}

                    {podeGerir && (
                        <SeccaoIndisponibilidades
                            key={talhao.id}
                            idTalhao={talhao.id}
                            aoSessaoExpirada={terminarSessao}
                        />
                    )}

                    <section
                        className="mt-8"
                        aria-labelledby="titulo-canteiros"
                    >
                        <h2
                            id="titulo-canteiros"
                            className="titulo-seccao"
                        >
                            Canteiros e culturas
                        </h2>

                        <dl className="mt-6 grid grid-cols-1 gap-6 rounded-cartao bg-suave p-6 sm:grid-cols-3">
                            <div>
                                <dt className="text-apoio text-secundario">
                                    Canteiros ativos
                                </dt>
                                <dd className="mt-2">
                                    {ativos.length}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-apoio text-secundario">
                                    Soma das áreas indicadas
                                </dt>
                                <dd className="mt-2">
                                    {formatarArea(areaIndicada)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-apoio text-secundario">
                                    Área total do talhão
                                </dt>
                                <dd className="mt-2">
                                    {formatarArea(talhao.area)}
                                </dd>
                            </div>
                        </dl>

                        <p className="mt-4 text-apoio text-secundario">
                            A gestão de canteiros e culturas estará disponível na próxima etapa de desenvolvimento.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled
                                className="botao-principal"
                            >
                                Criar canteiro
                            </button>

                            <button
                                type="button"
                                disabled
                                className="botao-secundario"
                            >
                                Registar cultura
                            </button>
                        </div>

                        <div className="mt-6 space-y-6">
                            {canteiros.map((esteCanteiro) => (
                                <CartaoCanteiro
                                    key={esteCanteiro.id}
                                    canteiro={esteCanteiro}
                                />
                            ))}

                            {canteiros.length === 0 && (
                                <p className="cartao">
                                    Não foram encontrados canteiros.
                                </p>
                            )}
                        </div>
                    </section>
                </>
            )}
        </AppLayout>
    );
}
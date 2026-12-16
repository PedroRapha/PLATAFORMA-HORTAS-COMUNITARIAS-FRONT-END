import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';

import SeccaoIndisponibilidades from '../components/gerais/SeccaoIndisponibilidades.jsx';

import AppLayout from '../components/layouts/AppLayout.jsx';
import EstadoTalhao from '../components/gestaoTalhao/EstadoTalhao.jsx';
import CartaoCanteiro from '../components/gestaoTalhao/CartaoCanteiro.jsx';
import SeccaoAtribuicoes from '../components/gestaoTalhao/SeccaoAtribuicoes.jsx';
import ArquivarTalhaoModal from '../components/gestaoTalhao/ArquivarTalhaoModal.jsx';
import DesativarCanteiroModal from '../components/gestaoCanteiro/DesativarCanteiroModal.jsx';
import SeccaoTarefasTalhao from '../components/tarefas/SeccaoTarefasTalhao.jsx';
import CabecalhoPagina from '../components/gerais/CabecalhoPagina.jsx';

import {
    AlertaErro,
    AlertaSucesso,
    classesInput,
} from '../components/gerais/CamposFormulario.jsx';

import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import useDadosTalhao from '../hooks/useDadosTalhao.js';
import MinhasAtribuicoesDoTalhao from '../components/gestaoTalhao/MinhasAtribuicoesDoTalhao.jsx';

const formatarArea = (area) =>
    `${Number(area).toLocaleString('pt-PT')} m²`;

const opcoesEstadoCanteiro = [
    { valor: 'ATIVO', texto: 'Ativos' },
    { valor: 'INATIVO', texto: 'Inativos' },
    { valor: 'TODOS', texto: 'Todos' },
];

export default function DetalheTalhao() {
    const { terminarSessao } = useAuth();
    const { idHorta, idTalhao } = useParams();
    const location = useLocation();
    const { perfilAtual } = usePapeis();

    const [aArquivar, setAArquivar] = useState(false);
    const [canteiroADesativar, setCanteiroADesativar] = useState(null);
    const [estadoCanteiros, setEstadosCanteiros] = useState('ATIVO');
    const [mensagemCanteiro, setMensagemCanteiro] = useState('');

    const { horta, talhao, erro, aCarregar, tentarNovamente } = useDadosTalhao(idHorta, idTalhao);

    const arquivado = talhao?.estado === 'ARQUIVADO';

    const papel = perfilAtual?.papel?.abreviacao;

    const podeGerirTalhao =
        papel === 'ADM' ||
        (
            papel === 'GES' &&
            Number(perfilAtual?.horta?.id) === Number(idHorta)
        );

    const podeGerirCanteiros =
        !arquivado &&
        papel === 'UT' &&
        Number(perfilAtual?.horta?.id) === Number(idHorta) &&
        talhao?.canteiros !== undefined;

    // A titularidade é confirmada pela API, independentemente do perfil.
    // Orienta quem tem atribuição atual neste talhão, mas está
    // a consultar com outro contexto de apresentação.
    const mostrarAvisoContexto =
        !arquivado &&
        talhao?.temAtribuicaoAtual === true &&
        (
            papel !== 'UT' ||
            Number(perfilAtual?.horta?.id) !== Number(idHorta)
        );

    const podeConsultarTarefas =
        podeGerirTalhao ||
        (
            papel === 'UT' &&
            Number(perfilAtual?.horta?.id) === Number(idHorta) &&
            //como antes a atribuição do utilizador é validada, aqui é só utilizar
            // a presença de canteiros, que indica que o utilizador tem atribuição válida
            // para evitar voltar a consultar a BD
            talhao?.canteiros !== undefined
        );

    const canteiros = talhao?.canteiros ?? [];
    const canteirosVisiveis = canteiros.filter(
        (canteiro) =>
            estadoCanteiros === 'TODOS' ||
            canteiro.estado === estadoCanteiros,
    );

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
                to={podeGerirTalhao ? `/hortas/${idHorta}/talhoes` : '/minhas-atribuicoes'}
                className="font-semibold text-principal hover:underline"
            >
                {podeGerirTalhao ? '← Voltar aos talhões' : '← Ver as minhas atribuições'}
            </Link>

            <CabecalhoPagina
                titulo={talhao?.nome ?? 'Talhão'}
                etiqueta={horta?.nome}
                descricao="Consulte as informações do talhão, os seus canteiros e os registos de atividade."
            />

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

            {mostrarAvisoContexto && (
                <p
                    role="status"
                    className="mt-6 rounded-controle border border-aviso/30 bg-aviso-fundo p-4 text-sm"
                >
                    Está a consultar este talhão com outro perfil selecionado. Para gerir os seus canteiros e tarefas, selecione o perfil de Utilizador de Talhão da {horta?.nome ?? 'horta correspondente'} {' '}no seletor de perfil.
                </p>
            )}

            {talhao && (
                <>
                    <AlertaSucesso>
                        {location.state?.mensagem}
                    </AlertaSucesso>

                    {/* RF083: abre a listagem existente com as ocorrências deste talhão,
                    incluindo as resolvidas, para consultar o seu histórico.
                    O backend verifica a autorização para aceder à horta. */}
                    {podeGerirTalhao && (
                        <Link
                            to={`/hortas/${idHorta}/ocorrencias?idTalhao=${talhao.id}&estado=TODAS`}
                            className="botao-secundario mt-6 inline-flex"
                        >
                            Ver ocorrências deste talhão
                        </Link>
                    )}

                    <section className="cartao mt-6">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="titulo-seccao">
                                Informações do talhão
                            </h2>

                            {podeGerirTalhao && !arquivado && (
                                <div className='flex flex-wrap gap-3'>
                                    <Link
                                        to={`/hortas/${idHorta}/talhoes/${idTalhao}/editar`}
                                        className="botao-secundario"
                                    >
                                        Editar dados
                                    </Link>

                                    <button
                                        type='button'
                                        onClick={() => setAArquivar(true)}
                                        className='botao-secundario'
                                    >
                                        Arquivar talhão
                                    </button>
                                </div>
                            )}
                        </div>

                        {arquivado && (
                            <p
                                role='status'
                                className='mt-6 rounded-controle bg-suave p-4 text-sm text-secundario'
                            >
                                Este talhão está arquivado. Os registos associados continuam disponíveis para consulta.
                            </p>
                        )}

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
                                    <EstadoTalhao estado={talhao.estadoAtual} />
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {podeGerirTalhao ? (
                        <SeccaoAtribuicoes
                            key={talhao.id}
                            talhao={talhao}
                            aoSessaoExpirada={terminarSessao}
                        />
                    ) : (
                        <MinhasAtribuicoesDoTalhao
                            key={talhao.id}
                            idTalhao={talhao.id}
                            aoSessaoExpirada={terminarSessao}
                        />
                    )}

                    {podeGerirTalhao && !arquivado && (
                        <SeccaoIndisponibilidades
                            key={talhao.id}
                            idTalhao={talhao.id}
                            aoSessaoExpirada={terminarSessao}
                        />
                    )}

                    {podeConsultarTarefas && (
                        <SeccaoTarefasTalhao
                            key={`${talhao.id}-${perfilAtual?.id}`}
                            idTalhao={talhao.id}
                            podeGerir={podeGerirCanteiros}
                            idHorta={talhao.idHorta}
                        />
                    )}

                    {talhao.canteiros !== undefined && (<section
                        className="mt-8"
                        aria-labelledby="titulo-canteiros"
                    >
                        <h2
                            id="titulo-canteiros"
                            className="titulo-seccao"
                        >
                            Canteiros e culturas
                        </h2>

                        <p className='mt-2 text-secundario'>
                            Pode dividir o talhão em canteiros para organizar as suas culturas e tarefas.
                            Se preferir, pode usar apenas o canteiro inicial.
                        </p>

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

                        <div className="mt-6 flex flex-wrap gap-3">
                            {podeGerirCanteiros && (
                                <Link
                                    to={`/hortas/${idHorta}/talhoes/${idTalhao}/canteiros/novo`}
                                    className="botao-principal"
                                >
                                    Criar canteiro
                                </Link>
                            )}

                            <button
                                type="button"
                                disabled
                                className="botao-secundario"
                            >
                                Registar cultura
                            </button>
                        </div>

                        <AlertaSucesso>{mensagemCanteiro}</AlertaSucesso>

                        <div className='mt-6 max-w-xs'>
                            <label
                                htmlFor='filtro-estado-canteiros'
                                className='mb-2 block text-sm'
                            >
                                Estado dos canteiros
                            </label>

                            <select
                                id='filtro-estado-canteiros'
                                value={estadoCanteiros}
                                onChange={(evento) => setEstadosCanteiros(evento.target.value)}
                                className={classesInput()}
                            >
                                {opcoesEstadoCanteiro.map(({ valor, texto }) => (
                                    <option key={valor} value={valor}>
                                        {texto}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mt-6 space-y-6">
                            {canteirosVisiveis.map((esteCanteiro) => (
                                <CartaoCanteiro
                                    key={esteCanteiro.id}
                                    canteiro={esteCanteiro}
                                    podeEditar={podeGerirCanteiros}
                                    destinoEditar={
                                        `/hortas/${idHorta}/talhoes/${idTalhao}/canteiros/${esteCanteiro.id}/editar`
                                    }
                                    destinoRegistar={
                                        `/hortas/${idHorta}/talhoes/${idTalhao}/canteiros/${esteCanteiro.id}/plantacoes/nova`
                                    }
                                    aoDesativar={() => {
                                        setMensagemCanteiro('');
                                        setCanteiroADesativar(esteCanteiro);
                                    }}
                                />
                            ))}

                            {canteirosVisiveis.length === 0 && (
                                <p className="cartao">
                                    Não existem canteiros para o filtro selecionado.
                                </p>
                            )}
                        </div>
                    </section>)}
                </>
            )}

            {aArquivar && talhao && !arquivado && (
                <ArquivarTalhaoModal
                    talhao={talhao}
                    aoFechar={() => setAArquivar(false)}
                />
            )}
            {canteiroADesativar && podeGerirCanteiros && (
                <DesativarCanteiroModal
                    canteiro={canteiroADesativar}
                    aoFechar={() => setCanteiroADesativar(null)}
                    aoDesativar={() => {
                        setCanteiroADesativar(null);
                        setMensagemCanteiro('Canteiro desativado com sucesso');
                        tentarNovamente();
                    }}
                />
            )}
        </AppLayout>
    );
}
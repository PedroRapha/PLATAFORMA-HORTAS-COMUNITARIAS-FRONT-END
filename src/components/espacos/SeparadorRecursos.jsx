// src/components/espacos/SeparadorRecursos.jsx
// O separador "Recursos" da página da horta (RF057).
// Todos consultam; o Gestor e o Administrador registam, editam e mudam o estado.
import { useEffect, useState } from 'react';
import CartaoRecurso from './CartaoRecurso.jsx';
import ModalRecurso from './ModalRecurso.jsx';
import ModalConfirmar from './ModalConfirmar.jsx';
import ModalIndisponibilidadesRecurso from './ModalIndisponibilidadesRecurso.jsx';
import { Pesquisa, Segmentado, EstadoVazio, GrelhaEsqueleto } from './FiltrosEspacos.jsx';
import { dadosEstado } from './EstadoRecurso.jsx';
import { IconeRecurso, IconeMais, IconeArquivar } from './IconesEspacos.jsx';
import { listarRecursos, atualizarRecurso, listarCategorias } from '../../services/espacos.service.js';

const GRELHA = 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4';

const ORDENS = [
  { valor: 'nome', texto: 'Nome (A–Z)' },
  { valor: 'recentes', texto: 'Mais recentes' },
  { valor: 'quantidade', texto: 'Maior quantidade' },
];

// filtros: { pesquisa, estado, categoria, ordenar } (do endereço)
export default function SeparadorRecursos({
  idHorta,
  filtros,
  mudarFiltros,
  ehAdministrador,
  aoResumo,
  aoSucesso,
  aoErro,
  terminarSessao,
}) {
  const { pesquisa, estado, categoria, ordenar } = filtros;
  const [recursos, setRecursos] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [podeGerir, setPodeGerir] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [aCarregar, setACarregar] = useState(true);
  const [primeiraCarga, setPrimeiraCarga] = useState(true);
  const [versao, setVersao] = useState(0);
  const [aMudar, setAMudar] = useState(null); // o id do recurso cujo estado está a mudar

  const [emEdicao, setEmEdicao] = useState(undefined);
  const [confirmacao, setConfirmacao] = useState(null);
  const [indisponibilidadesDe, setIndisponibilidadesDe] = useState(null); // RF059: o recurso do modal

  // As categorias (para o filtro e para o formulário): carregam-se uma vez
  useEffect(() => {
    let ativo = true;
    listarCategorias()
      .then(({ ok, corpo }) => ativo && ok && setCategorias(corpo.dados.categorias))
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarRecursos(idHorta, { pesquisa, estado, idCategoria: categoria, ordenar })
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) {
          aoErro(status === 403 ? 'Não tem permissão para consultar os recursos desta horta.' : corpo.mensagem ?? 'Não foi possível carregar os recursos.');
          return;
        }
        const c = corpo.dados.contagem;
        setRecursos(corpo.dados.recursos);
        setContagem(c ?? null);
        setPodeGerir(corpo.dados.podeGerir);
        aoResumo({
          total: c ? c.DISPONIVEL + c.EM_MANUTENCAO : corpo.dados.recursos.length,
          emManutencao: c?.EM_MANUTENCAO ?? 0,
        });
      })
      .catch(() => ativo && aoErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => {
        if (!ativo) return;
        setACarregar(false);
        setPrimeiraCarga(false);
      });
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHorta, pesquisa, estado, categoria, ordenar, versao]);

  const recarregar = (mensagem) => {
    if (mensagem) aoSucesso(mensagem);
    setVersao((v) => v + 1);
  };

  const gravarEstado = async (recurso, novoEstado) => {
    setAMudar(recurso.id);
    try {
      const { ok, status, corpo } = await atualizarRecurso(idHorta, recurso.id, { estado: novoEstado });
      if (status === 401) return terminarSessao(), null;
      if (!ok) return corpo.mensagem ?? 'Não foi possível mudar o estado.';
      setConfirmacao(null);
      recarregar(`«${recurso.nome}» passou a ${dadosEstado(novoEstado).texto.toLowerCase()}.`);
      return null;
    } finally {
      setAMudar(null);
    }
  };

  // Passar a INATIVO retira o recurso a toda a gente: pede confirmação. Os outros estados mudam logo.
  const mudarEstado = async (recurso, novoEstado) => {
    if (novoEstado === recurso.estado) return;
    if (novoEstado === 'INATIVO') {
      setConfirmacao({
        titulo: 'Retirar recurso',
        descricao: recurso.nome,
        Icone: IconeArquivar,
        tom: 'aviso',
        textoBotao: 'Passar a inativo',
        consequencias: [
          'Deixa de aparecer aos Utilizadores de talhão e aos Colaboradores.',
          'Não pode ser reservado enquanto estiver inativo.',
          'O histórico mantém-se e pode voltar a pô-lo disponível quando quiser.',
        ],
        executar: () => gravarEstado(recurso, 'INATIVO'),
      });
      return;
    }
    const erro = await gravarEstado(recurso, novoEstado);
    if (erro) aoErro(erro);
  };

  // As opções de estado: quem gere vê também os inativos
  const opcoesEstado = [
    { valor: '', texto: 'Em uso', total: contagem ? contagem.DISPONIVEL + contagem.EM_MANUTENCAO : undefined },
    { valor: 'DISPONIVEL', texto: 'Disponíveis', total: contagem?.DISPONIVEL },
    { valor: 'EM_MANUTENCAO', texto: 'Em manutenção', total: contagem?.EM_MANUTENCAO },
    ...(podeGerir
      ? [
          { valor: 'INATIVO', texto: 'Inativos', total: contagem?.INATIVO },
          { valor: 'TODOS', texto: 'Todos' },
        ]
      : []),
  ];

  const comFiltros = Boolean(pesquisa || estado || categoria);

  return (
    <>
      {/* ---------- Barra de ferramentas ---------- */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Pesquisa
            id="pesquisa-recursos"
            valor={pesquisa}
            aoMudar={(v) => mudarFiltros({ pesquisa: v })}
            placeholder="Pesquisar recursos"
          />
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <label htmlFor="filtro-categoria" className="sr-only">
              Categoria
            </label>
            <select
              id="filtro-categoria"
              value={categoria}
              onChange={(e) => mudarFiltros({ categoria: e.target.value })}
              className="min-h-11 rounded-controle border border-contorno bg-superficie px-3 text-sm focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            >
              <option value="">Todas as categorias</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <label htmlFor="ordenar-recursos" className="sr-only">
              Ordenar
            </label>
            <select
              id="ordenar-recursos"
              value={ordenar || 'nome'}
              onChange={(e) => mudarFiltros({ ordenar: e.target.value === 'nome' ? null : e.target.value })}
              className="min-h-11 rounded-controle border border-contorno bg-superficie px-3 text-sm focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            >
              {ORDENS.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.texto}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Segmentado
            rotulo="Estado dos recursos"
            valor={estado}
            aoMudar={(v) => mudarFiltros({ estado: v })}
            opcoes={opcoesEstado}
          />
          {podeGerir && (
            <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex shrink-0 items-center justify-center gap-2">
              <IconeMais className="h-4 w-4" />
              Novo recurso
            </button>
          )}
        </div>
      </div>

      {/* ---------- A lista ---------- */}
      <div className="mt-5" aria-busy={aCarregar}>
        <p className="sr-only" aria-live="polite">
          {aCarregar ? 'A carregar recursos' : `${recursos.length} recursos`}
        </p>

        {primeiraCarga ? (
          <GrelhaEsqueleto quantos={4} classeGrelha={GRELHA} />
        ) : recursos.length === 0 ? (
          comFiltros ? (
            <EstadoVazio
              Icone={IconeRecurso}
              titulo="Nenhum recurso corresponde aos filtros"
              texto="Experimente outra pesquisa, categoria ou estado."
              acao={
                <button type="button" onClick={() => mudarFiltros({ pesquisa: null, estado: null, categoria: null })} className="botao-secundario">
                  Limpar filtros
                </button>
              }
            />
          ) : (
            <EstadoVazio
              Icone={IconeRecurso}
              titulo="Ainda não há recursos"
              texto={
                podeGerir
                  ? 'Registe as ferramentas e os equipamentos partilhados, com a quantidade que a horta tem de cada um.'
                  : 'Quando o Gestor registar as ferramentas e os equipamentos partilhados, aparecem aqui.'
              }
              acao={
                podeGerir && (
                  <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex items-center gap-2">
                    <IconeMais className="h-4 w-4" />
                    Registar o primeiro recurso
                  </button>
                )
              }
            />
          )
        ) : (
          <ul className={`${GRELHA} transition-opacity ${aCarregar ? 'opacity-50' : ''}`}>
            {recursos.map((recurso) => (
              <li key={recurso.id}>
                <CartaoRecurso
                  recurso={recurso}
                  podeGerir={podeGerir}
                  aoEditar={setEmEdicao}
                  aoMudarEstado={mudarEstado}
                  aoIndisponibilidades={setIndisponibilidadesDe}
                  aMudar={aMudar === recurso.id}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <ModalRecurso
        aberto={emEdicao !== undefined}
        recurso={emEdicao ?? null}
        idHorta={idHorta}
        categorias={categorias}
        ehAdministrador={ehAdministrador}
        aoFechar={() => setEmEdicao(undefined)}
        aoGuardar={(_, mensagem) => {
          setEmEdicao(undefined);
          recarregar(mensagem);
        }}
        aoSessaoExpirada={terminarSessao}
      />
      <ModalConfirmar pedido={confirmacao} aoFechar={() => setConfirmacao(null)} />
      <ModalIndisponibilidadesRecurso
        recurso={indisponibilidadesDe}
        aoFechar={() => setIndisponibilidadesDe(null)}
        // Ao registar ou cancelar, a lista volta a carregar (atualiza o aviso "indisponíveis hoje")
        aoAlterar={() => setVersao((v) => v + 1)}
        aoSessaoExpirada={terminarSessao}
      />
    </>
  );
}

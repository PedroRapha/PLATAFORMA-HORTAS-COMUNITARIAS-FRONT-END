import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { IconePesquisa } from '../components/gerais/Icones.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import {
  listarAtribuicoesHorta,
  listarColaboracoesHorta,
  terminarColaboracao,
} from '../services/participantes.service.js';
import ResumoParticipantes from '../components/participantes/ResumoParticipantes.jsx';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import CartaoParticipante, { CartaoParticipanteEsqueleto } from '../components/participantes/CartaoParticipante.jsx';
import ModalTerminarColaboracao from '../components/participantes/ModalTerminarColaboracao.jsx';
import {
  IconePessoas,
  IconeTalhao,
  IconeColaborador,
  IconeAviso,
  IconeArquivo,
} from '../components/gerais/Icones.jsx';
import {
  DIAS_A_TERMINAR,
  deAtribuicao,
  deColaboracao,
  ordenarParticipantes,
} from '../components/participantes/formatosParticipantes.js';

/* ---------------- Opções dos filtros ---------------- */

const TIPOS = ['todos', 'ut', 'col'];
const ESTADOS = [
  { valor: 'ATIVA', texto: 'Ativos' },
  { valor: 'TERMINADA', texto: 'Terminados' },
  { valor: 'TODAS', texto: 'Todos' },
];

// As duas APIs aceitam estas três ordenações...
const ORDENS_COMUNS = [
  { valor: 'recentes', texto: 'Mais recentes primeiro' },
  { valor: 'antigas', texto: 'Mais antigas primeiro' },
  { valor: 'nome', texto: 'Nome (A–Z)' },
];
// ...e as atribuições aceitam mais duas (só fazem sentido no separador dos talhões)
const ORDENS_UT = [
  { valor: 'fim', texto: 'Fim previsto mais próximo' },
  { valor: 'talhao', texto: 'Talhão' },
];

const ordensDoTipo = (tipo) => (tipo === 'ut' ? [...ORDENS_COMUNS, ...ORDENS_UT] : ORDENS_COMUNS);
const ehOrdemComum = (valor) => ORDENS_COMUNS.some((o) => o.valor === valor);

const VAZIO = { lista: [], contagem: {} };

// Lê os filtros do endereço, corrigindo valores que não existem (ex.: ?tipo=xpto → "todos")
function lerFiltros(parametros) {
  const tipo = TIPOS.includes(parametros.get('tipo')) ? parametros.get('tipo') : 'todos';
  const estadoLido = parametros.get('estado');
  const ordenarLido = parametros.get('ordenar');
  const aTerminar = tipo !== 'col' && parametros.get('aTerminar') === 'true';

  return {
    tipo,
    // "A terminar" só existe nas ativas
    estado: aTerminar ? 'ATIVA' : ESTADOS.some((e) => e.valor === estadoLido) ? estadoLido : 'ATIVA',
    pesquisa: parametros.get('pesquisa') ?? '',
    ordenar: ordensDoTipo(tipo).some((o) => o.valor === ordenarLido) ? ordenarLido : 'recentes',
    aTerminar,
  };
}

export default function ParticipantesHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();

  const filtros = lerFiltros(parametros);
  const { tipo, estado, pesquisa, ordenar, aTerminar } = filtros;
  const chaveFiltros = JSON.stringify(filtros);

  const [nomeHorta, setNomeHorta] = useState('');
  const [atribuicoes, setAtribuicoes] = useState(VAZIO);
  const [colaboracoes, setColaboracoes] = useState(VAZIO);
  const [aCarregar, setACarregar] = useState(true);
  const [primeiraCarga, setPrimeiraCarga] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [textoPesquisa, setTextoPesquisa] = useState(pesquisa);
  const [paraTerminar, setParaTerminar] = useState(null); // o Colaborador do modal
  const [versao, setVersao] = useState(0); // +1 → volta a carregar (ex.: depois de terminar)

  /* ---------------- Mudar filtros = mudar o endereço ---------------- */

  // alteracoes: { nome: valor }. Um valor vazio ou null tira o parâmetro do endereço.
  const mudarFiltros = (alteracoes) => {
    const novos = new URLSearchParams(parametros);
    for (const [nome, valor] of Object.entries(alteracoes)) {
      if (valor === null || valor === '' || valor === false) novos.delete(nome);
      else novos.set(nome, String(valor));
    }
    setParametros(novos, { replace: true });
  };

  const mudarTipo = (novoTipo) =>
    mudarFiltros({
      tipo: novoTipo === 'todos' ? null : novoTipo,
      // Ao sair dos talhões, "fim" e "talhao" deixam de existir; e "a terminar" também
      ordenar: novoTipo !== 'ut' && !ehOrdemComum(ordenar) ? null : ordenar === 'recentes' ? null : ordenar,
      aTerminar: novoTipo === 'col' ? null : aTerminar,
    });

  const alternarATerminar = () =>
    aTerminar
      ? mudarFiltros({ aTerminar: null, ordenar: ordenar === 'fim' ? null : ordenar })
      : mudarFiltros({ tipo: 'ut', estado: null, aTerminar: true, ordenar: 'fim' });

  const limparFiltros = () => {
    setTextoPesquisa('');
    setParametros(tipo === 'todos' ? {} : { tipo }, { replace: true });
  };

  const filtrosAtivos = estado !== 'ATIVA' || pesquisa || ordenar !== 'recentes' || aTerminar;

  /* ---------------- Nome da horta ---------------- */

  useEffect(() => {
    let ativo = true;
    obterHorta(idHorta).then(({ ok, corpo }) => ativo && ok && setNomeHorta(corpo.dados.horta.nome));
    return () => {
      ativo = false;
    };
  }, [idHorta]);

  /* ---------------- A mensagem de sucesso desaparece sozinha ---------------- */

  useEffect(() => {
    if (!sucesso) return;
    const temporizador = setTimeout(() => setSucesso(''), 6000);
    return () => clearTimeout(temporizador);
  }, [sucesso]);

  /* ---------------- Pesquisa com "debounce" (300 ms) ---------------- */

  useEffect(() => {
    if (textoPesquisa.trim() === pesquisa) return;
    const temporizador = setTimeout(() => mudarFiltros({ pesquisa: textoPesquisa.trim() }), 300);
    return () => clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoPesquisa]);

  /* ---------------- Carregar as duas listas ---------------- */
  // Pedem-se SEMPRE as duas: os separadores e os números do topo precisam das contagens de ambas.

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    setErro('');

    const atuais = JSON.parse(chaveFiltros);
    const filtrosUT = {
      estado: atuais.estado,
      pesquisa: atuais.pesquisa,
      ordenar: atuais.ordenar,
      ...(atuais.aTerminar && { aTerminar: 'true' }),
    };
    const filtrosCOL = {
      estado: atuais.estado,
      pesquisa: atuais.pesquisa,
      ordenar: ehOrdemComum(atuais.ordenar) ? atuais.ordenar : 'recentes',
    };

    Promise.all([listarAtribuicoesHorta(idHorta, filtrosUT), listarColaboracoesHorta(idHorta, filtrosCOL)])
      .then(([ut, col]) => {
        if (!ativo) return;
        if (ut.status === 401 || col.status === 401) return terminarSessao();

        if (ut.ok) setAtribuicoes({ lista: ut.corpo.dados.atribuicoes, contagem: ut.corpo.dados.contagem });
        if (col.ok) setColaboracoes({ lista: col.corpo.dados.colaboracoes, contagem: col.corpo.dados.contagem });

        const falhou = [ut, col].find((r) => !r.ok);
        if (falhou) {
          setErro(
            falhou.status === 403
              ? 'Não tem permissão para consultar os participantes desta horta.'
              : falhou.corpo?.mensagem ?? 'Não foi possível carregar todos os participantes.',
          );
        }
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => {
        if (!ativo) return;
        setACarregar(false);
        setPrimeiraCarga(false);
      });

    return () => {
      ativo = false;
    };
  }, [idHorta, chaveFiltros, versao, terminarSessao]);

  /* ---------------- O que se mostra ---------------- */

  const participantes = useMemo(() => {
    const ut = tipo !== 'col' ? atribuicoes.lista.map(deAtribuicao) : [];
    const col = tipo !== 'ut' ? colaboracoes.lista.map(deColaboracao) : [];
    // Num só tipo, a API já ordenou; em "Todos", junta-se e ordena-se aqui
    return tipo === 'todos' ? ordenarParticipantes([...ut, ...col], ordenar) : [...ut, ...col];
  }, [tipo, ordenar, atribuicoes, colaboracoes]);

  const cAtrib = atribuicoes.contagem;
  const cColab = colaboracoes.contagem;

  // O número de cada separador segue o estado escolhido (ativos, terminados ou todos)
  const contarEstado = (c) =>
    estado === 'TODAS' ? (c.ATIVA ?? 0) + (c.TERMINADA ?? 0) : c[estado] ?? 0;
  const totalUT = aTerminar ? cAtrib.A_TERMINAR ?? 0 : contarEstado(cAtrib);
  const totalCOL = contarEstado(cColab);
  const ativosTotal = (cAtrib.ATIVA ?? 0) + (cColab.ATIVA ?? 0);
  const historico = (cAtrib.TERMINADA ?? 0) + (cColab.TERMINADA ?? 0);

  const separadores = [
    { valor: 'todos', texto: 'Todos', Icone: IconePessoas, total: aTerminar ? totalUT : totalUT + totalCOL },
    { valor: 'ut', texto: 'Utilizadores de talhão', Icone: IconeTalhao, total: totalUT },
    { valor: 'col', texto: 'Colaboradores', Icone: IconeColaborador, total: aTerminar ? 0 : totalCOL },
  ];

  // Os cartões do topo: números da horta e atalhos para os filtros mais úteis
  const indicadores = [
    {
      chave: 'ut',
      rotulo: 'Utilizadores de talhão',
      detalhe: 'com atribuição ativa',
      valor: cAtrib.ATIVA ?? 0,
      Icone: IconeTalhao,
      tom: 'principal',
      ativo: tipo === 'ut' && estado === 'ATIVA' && !aTerminar,
      aoEscolher: () => mudarFiltros({ tipo: 'ut', estado: null, aTerminar: null, ordenar: null }),
    },
    {
      chave: 'col',
      rotulo: 'Colaboradores',
      detalhe: 'ativos',
      valor: cColab.ATIVA ?? 0,
      Icone: IconeColaborador,
      tom: 'sucesso',
      ativo: tipo === 'col' && estado === 'ATIVA',
      aoEscolher: () => mudarFiltros({ tipo: 'col', estado: null, aTerminar: null, ordenar: null }),
    },
    {
      chave: 'aterminar',
      rotulo: 'A terminar',
      detalhe: `próximos ${DIAS_A_TERMINAR} dias`,
      valor: cAtrib.A_TERMINAR ?? 0,
      Icone: IconeAviso,
      tom: 'aviso',
      ativo: aTerminar,
      aoEscolher: alternarATerminar,
    },
    {
      chave: 'historico',
      rotulo: 'Histórico',
      detalhe: 'participações terminadas',
      valor: historico,
      Icone: IconeArquivo,
      tom: 'neutro',
      ativo: tipo === 'todos' && estado === 'TERMINADA',
      aoEscolher: () => mudarFiltros({ tipo: null, estado: 'TERMINADA', aTerminar: null, ordenar: null }),
    },
  ];

  /* ---------------- Terminar uma colaboração ---------------- */

  // Devolve null se correu bem, ou o texto do erro para o modal mostrar
  const confirmarTermino = async (motivo) => {
    const { ok, status, corpo } = await terminarColaboracao(idHorta, paraTerminar.id, motivo);

    if (ok) {
      setParaTerminar(null);
      setSucesso(corpo.mensagem);
      setVersao((v) => v + 1);
      return null;
    }
    if (status === 401) {
      terminarSessao();
      return null;
    }
    if (status === 409 || status === 404) setVersao((v) => v + 1); // a lista estava desatualizada
    return corpo.erros?.motivo?.[0] ?? corpo.mensagem ?? 'Não foi possível terminar a colaboração.';
  };

  /* ---------------- Textos do estado vazio ---------------- */

  const vazio = filtrosAtivos
    ? {
        titulo: 'Ninguém corresponde aos filtros',
        texto: aTerminar
          ? `Nenhuma atribuição termina nos próximos ${DIAS_A_TERMINAR} dias. Está tudo em dia.`
          : 'Experimente outra pesquisa ou limpe os filtros para ver todos os participantes.',
      }
    : {
        todos: {
          titulo: 'A horta ainda não tem participantes',
          texto: 'Quando aprovar candidaturas, os Utilizadores de talhão e os Colaboradores aparecem aqui.',
        },
        ut: {
          titulo: 'Ainda não há talhões atribuídos',
          texto: 'As atribuições aparecem aqui assim que um talhão for atribuído a um Utilizador de talhão.',
        },
        col: {
          titulo: 'Ainda não há Colaboradores',
          texto: 'Ao aprovar uma candidatura a Colaborador, a pessoa aparece aqui.',
        },
      }[tipo];

  const idPainel = 'painel-participantes';

  return (
    <AppLayout caminhoAtual="Participantes">
      <Link
        to={`/hortas/${idHorta}/talhoes`}
        className="inline-flex py-1 text-sm font-semibold text-principal hover:underline"
      >
        ← {nomeHorta || 'Horta'}
      </Link>

      {/* ================= Cabeçalho com os números da horta ================= */}
      <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
        {/* Desenho decorativo ao fundo (não é lido pelo leitor de ecrã) */}
        <IconePessoas className="pointer-events-none absolute -right-8 -top-10 h-48 w-48 text-principal/10 sm:h-64 sm:w-64" />

        <div className="relative">
          <p className="text-apoio font-semibold uppercase tracking-wider text-principal">
            {nomeHorta || ' '}
          </p>
          <h1 className="titulo-pagina mt-1 sm:text-3xl">Participantes</h1>
          <p className="mt-2 max-w-2xl text-sm text-secundario sm:text-base">
            Quem cultiva e quem colabora na horta.
            {!primeiraCarga && (
              <>
                {' '}
                {ativosTotal === 0 ? (
                  'Ainda não há participantes ativos.'
                ) : (
                  <strong className="font-semibold text-texto">
                    {ativosTotal} {ativosTotal === 1 ? 'pessoa ativa' : 'pessoas ativas'}
                    {(cAtrib.A_TERMINAR ?? 0) > 0 &&
                      `, ${cAtrib.A_TERMINAR} ${cAtrib.A_TERMINAR === 1 ? 'atribuição a terminar' : 'atribuições a terminar'}`}
                    .
                  </strong>
                )}
              </>
            )}
          </p>

          <ResumoParticipantes indicadores={indicadores} aCarregar={primeiraCarga} />
        </div>
      </header>

      <div className="mt-6">
        <AlertaSucesso>{sucesso}</AlertaSucesso>
        <AlertaErro>{erro}</AlertaErro>
      </div>

      {/* ================= Separadores + filtros + lista ================= */}
      <section className="cartao mt-6" aria-label="Lista de participantes">
        <SeparadoresParticipantes separadores={separadores} atual={tipo} aoMudar={mudarTipo} idPainel={idPainel} />

        {/* Barra de filtros */}
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <label htmlFor="pesquisa-participantes" className="sr-only">
              Pesquisar participantes
            </label>
            <IconePesquisa className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secundario" />
            <input
              id="pesquisa-participantes"
              type="search"
              value={textoPesquisa}
              onChange={(e) => setTextoPesquisa(e.target.value)}
              placeholder={tipo === 'col' ? 'Nome ou email' : 'Nome, email ou talhão (ex.: A-02)'}
              className="min-h-11 w-full rounded-controle border border-contorno bg-superficie py-2.5 pl-10 pr-3 text-sm placeholder:text-secundario/80 focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            />
          </div>

          {/* Estado: um controlo segmentado, mais rápido do que uma lista */}
          <div
            role="group"
            aria-label="Estado"
            className={`inline-flex shrink-0 rounded-controle border border-contorno bg-fundo p-1 ${aTerminar ? 'opacity-50' : ''}`}
          >
            {ESTADOS.map((e) => {
              const escolhido = estado === e.valor;
              return (
                <button
                  key={e.valor}
                  type="button"
                  aria-pressed={escolhido}
                  disabled={aTerminar}
                  onClick={() => mudarFiltros({ estado: e.valor === 'ATIVA' ? null : e.valor })}
                  className={`min-h-9 flex-1 rounded-controle px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal disabled:cursor-not-allowed sm:flex-none ${
                    escolhido ? 'bg-superficie font-semibold text-texto shadow-sm' : 'text-secundario hover:text-texto'
                  }`}
                >
                  {e.texto}
                </button>
              );
            })}
          </div>

          <div className="shrink-0">
            <label htmlFor="ordenar-participantes" className="sr-only">
              Ordenar
            </label>
            <select
              id="ordenar-participantes"
              value={ordenar}
              onChange={(e) => mudarFiltros({ ordenar: e.target.value === 'recentes' ? null : e.target.value })}
              className="min-h-11 w-full rounded-controle border border-contorno bg-superficie px-3 text-sm focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25 lg:w-auto"
            >
              {ordensDoTipo(tipo).map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.texto}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtros rápidos e limpar */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {tipo !== 'col' && (
            <button
              type="button"
              onClick={alternarATerminar}
              aria-pressed={aTerminar}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aviso ${
                aTerminar
                  ? 'border-aviso bg-aviso-fundo text-aviso'
                  : 'border-contorno text-secundario hover:border-aviso hover:text-aviso'
              }`}
            >
              <IconeAviso className="h-4 w-4" />A terminar ({cAtrib.A_TERMINAR ?? 0})
              {aTerminar && <span aria-hidden="true">✕</span>}
            </button>
          )}
          {filtrosAtivos && (
            <button type="button" onClick={limparFiltros} className="min-h-9 px-2 text-sm font-semibold text-principal hover:underline">
              Limpar filtros
            </button>
          )}
        </div>

        {/* ---------- A lista ---------- */}
        <div
          id={idPainel}
          role="tabpanel"
          aria-labelledby={`separador-${tipo}`}
          aria-busy={aCarregar}
          className="mt-5"
        >
          {/* Anuncia o resultado a quem usa leitor de ecrã, sem mexer no foco */}
          <p className="sr-only" aria-live="polite">
            {aCarregar ? 'A carregar participantes' : `${participantes.length} participantes encontrados`}
          </p>

          {aCarregar && participantes.length === 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {[0, 1, 2, 3].map((n) => (
                <CartaoParticipanteEsqueleto key={n} />
              ))}
            </div>
          ) : participantes.length === 0 ? (
            <div className="flex flex-col items-center rounded-cartao border border-dashed border-contorno px-6 py-14 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-suave text-principal">
                <IconePessoas className="h-8 w-8" />
              </span>
              <p className="mt-4 font-semibold">{vazio.titulo}</p>
              <p className="mt-1 max-w-sm text-sm text-secundario">{vazio.texto}</p>
              {filtrosAtivos ? (
                <button type="button" onClick={limparFiltros} className="botao-secundario mt-5">
                  Limpar filtros
                </button>
              ) : (
                <Link to={`/hortas/${idHorta}/candidaturas`} className="botao-secundario mt-5">
                  Ver candidaturas
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Ao refiltrar, a lista antiga fica visível (esbatida) até chegar a nova: não "pisca" */}
              <ul
                className={`grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 2xl:grid-cols-3 ${
                  aCarregar ? 'opacity-50' : ''
                }`}
              >
                {participantes.map((p) => (
                  <li key={p.chave}>
                    <CartaoParticipante participante={p} idHorta={idHorta} aoTerminar={setParaTerminar} />
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-apoio text-secundario">
                {participantes.length} participante{participantes.length === 1 ? '' : 's'}
              </p>
            </>
          )}
        </div>
      </section>

      <ModalTerminarColaboracao
        participante={paraTerminar}
        aoFechar={() => setParaTerminar(null)}
        aoConfirmar={confirmarTermino}
      />
    </AppLayout>
  );
}

import { useEffect, useState } from 'react';
import CartaoZona from './CartaoZona.jsx';
import ModalZona from './ModalZona.jsx';
import ModalConfirmar from './ModalConfirmar.jsx';
import { Pesquisa, Segmentado, EstadoVazio, GrelhaEsqueleto } from './FiltrosEspacos.jsx';
import { IconeZona, IconeMais, IconeArquivar } from './IconesEspacos.jsx';
import { listarZonas, arquivarZona, reativarZona } from '../../services/espacos.service.js';

const GRELHA = 'grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// filtros: { pesquisa, estado } (do endereço) · mudarFiltros({ nome: valor })
// aoResumo({ total }): a página mostra o número no separador
export default function SeparadorZonas({ idHorta, filtros, mudarFiltros, aoResumo, aoSucesso, aoErro, terminarSessao }) {
  const { pesquisa, estado } = filtros;
  const [zonas, setZonas] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [podeGerir, setPodeGerir] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [primeiraCarga, setPrimeiraCarga] = useState(true);
  const [versao, setVersao] = useState(0); // +1 → volta a carregar

  const [emEdicao, setEmEdicao] = useState(undefined); // undefined: fechado · null: nova · objeto: editar
  const [confirmacao, setConfirmacao] = useState(null);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarZonas(idHorta, { pesquisa, estado })
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) {
          aoErro(status === 403 ? 'Não tem permissão para consultar as zonas comuns desta horta.' : corpo.mensagem ?? 'Não foi possível carregar as zonas comuns.');
          return;
        }
        setZonas(corpo.dados.zonas);
        setContagem(corpo.dados.contagem ?? null);
        setPodeGerir(corpo.dados.podeGerir);
        aoResumo({ total: corpo.dados.contagem?.ATIVAS ?? corpo.dados.zonas.length });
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
  }, [idHorta, pesquisa, estado, versao]);

  const recarregar = (mensagem) => {
    if (mensagem) aoSucesso(mensagem);
    setVersao((v) => v + 1);
  };

  // Devolve null se correu bem, ou o texto do erro (para o modal de confirmação)
  const executar = async (pedidoApi) => {
    const { ok, status, corpo } = await pedidoApi();
    if (status === 401) return terminarSessao(), null;
    if (ok) {
      setConfirmacao(null);
      recarregar(corpo.mensagem);
      return null;
    }
    if (status === 409) setVersao((v) => v + 1); // a lista estava desatualizada
    return corpo.mensagem ?? 'Não foi possível concluir a operação.';
  };

  const pedirArquivo = (zona) => {
    const { tarefas = 0, ocorrencias = 0 } = zona.utilizacao ?? {};
    setConfirmacao({
      titulo: 'Arquivar zona comum',
      descricao: zona.nome,
      Icone: IconeArquivar,
      tom: 'aviso',
      textoBotao: 'Arquivar',
      consequencias: [
        'Deixa de aparecer aos Utilizadores de talhão e aos Colaboradores.',
        tarefas + ocorrencias > 0
          ? `O histórico mantém-se: ${plural(tarefas, 'tarefa', 'tarefas')} e ${plural(ocorrencias, 'ocorrência', 'ocorrências')} continuam associadas.`
          : 'Não tem tarefas nem ocorrências associadas.',
        'Pode reativá-la quando quiser, no estado «Arquivadas».',
      ],
      executar: () => executar(() => arquivarZona(idHorta, zona.id)),
    });
  };

  // Reativar não tem consequências para ninguém: faz-se logo, sem confirmação
  const reativar = async (zona) => {
    const erro = await executar(() => reativarZona(idHorta, zona.id));
    if (erro) aoErro(erro);
  };

  const comFiltros = Boolean(pesquisa) || (estado && estado !== 'ATIVAS');

  return (
    <>
      {/* ---------- Barra de ferramentas ---------- */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Pesquisa
          id="pesquisa-zonas"
          valor={pesquisa}
          aoMudar={(v) => mudarFiltros({ pesquisa: v })}
          placeholder="Pesquisar por nome ou descrição"
        />
        {podeGerir && (
          <>
            <Segmentado
              rotulo="Estado das zonas"
              valor={estado || 'ATIVAS'}
              aoMudar={(v) => mudarFiltros({ estado: v === 'ATIVAS' ? null : v })}
              opcoes={[
                { valor: 'ATIVAS', texto: 'Ativas', total: contagem?.ATIVAS },
                { valor: 'ARQUIVADAS', texto: 'Arquivadas', total: contagem?.ARQUIVADAS },
                { valor: 'TODAS', texto: 'Todas' },
              ]}
            />
            <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex shrink-0 items-center justify-center gap-2">
              <IconeMais className="h-4 w-4" />
              Nova zona
            </button>
          </>
        )}
      </div>

      {/* ---------- A lista ---------- */}
      <div className="mt-5" aria-busy={aCarregar}>
        <p className="sr-only" aria-live="polite">
          {aCarregar ? 'A carregar zonas comuns' : `${plural(zonas.length, 'zona comum', 'zonas comuns')}`}
        </p>

        {primeiraCarga ? (
          <GrelhaEsqueleto classeGrelha={GRELHA} />
        ) : zonas.length === 0 ? (
          comFiltros ? (
            <EstadoVazio
              Icone={IconeZona}
              titulo="Nenhuma zona corresponde aos filtros"
              texto="Experimente outra pesquisa ou veja todas as zonas."
              acao={
                <button type="button" onClick={() => mudarFiltros({ pesquisa: null, estado: null })} className="botao-secundario">
                  Limpar filtros
                </button>
              }
            />
          ) : (
            <EstadoVazio
              Icone={IconeZona}
              titulo="Ainda não há zonas comuns"
              texto={
                podeGerir
                  ? 'Registe os espaços partilhados da horta, como a compostagem ou o armazém, e as regras de cada um.'
                  : 'Quando o Gestor registar os espaços partilhados da horta, aparecem aqui com as suas regras.'
              }
              acao={
                podeGerir && (
                  <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex items-center gap-2">
                    <IconeMais className="h-4 w-4" />
                    Registar a primeira zona
                  </button>
                )
              }
            />
          )
        ) : (
          <ul className={`${GRELHA} transition-opacity ${aCarregar ? 'opacity-50' : ''}`}>
            {zonas.map((zona) => (
              <li key={zona.id}>
                <CartaoZona
                  zona={zona}
                  podeGerir={podeGerir}
                  aoEditar={setEmEdicao}
                  aoArquivar={pedirArquivo}
                  aoReativar={reativar}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <ModalZona
        aberto={emEdicao !== undefined}
        zona={emEdicao ?? null}
        idHorta={idHorta}
        aoFechar={() => setEmEdicao(undefined)}
        aoGuardar={(_, mensagem) => {
          setEmEdicao(undefined);
          recarregar(mensagem);
        }}
        aoSessaoExpirada={terminarSessao}
      />
      <ModalConfirmar pedido={confirmacao} aoFechar={() => setConfirmacao(null)} />
    </>
  );
}

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, classesInput } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Pesquisa, EstadoVazio } from '../components/zonasRecursos/FiltrosEspacos.jsx';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import CartaoOcorrencia from '../components/ocorrencias/CartaoOcorrencia.jsx';
import { IconeAlerta, IconeOcorrencia } from '../components/ocorrencias/IconesOcorrencias.jsx';
import { IconeRelogio, IconeVisto } from '../components/reservas/IconesReservas.jsx';
import { TIPOS, URGENCIAS } from '../components/ocorrencias/formatosOcorrencia.js';
import { listarDaHorta } from '../services/ocorrencias.service.js';
import { Esqueleto } from './MinhasOcorrencias.jsx';

const SEPARADORES = [
  { valor: 'ABERTA', texto: 'Por analisar', Icone: IconeAlerta },
  { valor: 'EM_ANALISE', texto: 'Em análise', Icone: IconeRelogio },
  { valor: 'RESOLVIDA', texto: 'Resolvidas', Icone: IconeVisto },
  { valor: 'TODAS', texto: 'Todas', Icone: IconeOcorrencia },
];

export default function OcorrenciasHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();

  // Os filtros vivem no endereço (partilháveis e o "voltar" do browser funciona)
  const filtros = {
    estado: SEPARADORES.some((s) => s.valor === parametros.get('estado')) ? parametros.get('estado') : 'ABERTA',
    urgencia: parametros.get('urgencia') ?? '',
    tipo: parametros.get('tipo') ?? '',
    pesquisa: parametros.get('pesquisa') ?? '',
  };
  const mudarFiltro = (campo, valor) => {
    const novos = new URLSearchParams(parametros);
    if (valor) novos.set(campo, valor);
    else novos.delete(campo);
    setParametros(novos, { replace: true });
  };

  const [ocorrencias, setOcorrencias] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [paginacao, setPaginacao] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');

  const chave = parametros.toString();
  useEffect(() => setPagina(1), [chave]);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarDaHorta(idHorta, { ...filtros, pagina })
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar as ocorrências.');
        setOcorrencias((atuais) => (pagina === 1 ? corpo.dados.ocorrencias : [...atuais, ...corpo.dados.ocorrencias]));
        setContagem(corpo.dados.contagem);
        setPaginacao(corpo.dados.paginacao);
        setErro('');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));
    return () => {
      ativo = false;
    };
    
  }, [idHorta, chave, pagina, terminarSessao]);

  const comFiltros = filtros.urgencia || filtros.tipo || filtros.pesquisa;
  const haMais = paginacao && paginacao.pagina < paginacao.totalPaginas;

  return (
    <AppLayout caminhoAtual="Ocorrências">
      <div className="max-w-4xl">
        <header>
          <h1 className="titulo-pagina">Ocorrências da horta</h1>
          <p className="mt-1 text-sm text-secundario">
            {contagem?.ABERTA > 0
              ? `${contagem.ABERTA} ${contagem.ABERTA === 1 ? 'ocorrência por analisar' : 'ocorrências por analisar'}. As mais urgentes aparecem primeiro.`
              : 'Os problemas comunicados por quem participa na horta.'}
          </p>
        </header>

        {erro && (
          <div className="mt-4">
            <AlertaErro>{erro}</AlertaErro>
          </div>
        )}

        <div className="mt-6">
          <SeparadoresParticipantes
            rotulo="Estado das ocorrências"
            separadores={SEPARADORES.map((s) => ({ ...s, total: contagem?.[s.valor] }))}
            atual={filtros.estado}
            aoMudar={(v) => mudarFiltro('estado', v === 'ABERTA' ? '' : v)}
            idPainel="painel-ocorrencias"
          />
        </div>

        {/* Pesquisa e filtros */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Pesquisa id="pesquisa-ocorrencias" valor={filtros.pesquisa} aoMudar={(v) => mudarFiltro('pesquisa', v)} placeholder="Pesquisar por título, descrição ou pessoa" />
          <label htmlFor="filtro-urgencia" className="sr-only">
            Urgência
          </label>
          <select id="filtro-urgencia" value={filtros.urgencia} onChange={(e) => mudarFiltro('urgencia', e.target.value)} className={`${classesInput()} sm:w-44`}>
            <option value="">Todas as urgências</option>
            {Object.entries(URGENCIAS).map(([v, u]) => (
              <option key={v} value={v}>
                Urgência {u.texto.toLowerCase()}
              </option>
            ))}
          </select>
          <label htmlFor="filtro-tipo" className="sr-only">
            Tipo
          </label>
          <select id="filtro-tipo" value={filtros.tipo} onChange={(e) => mudarFiltro('tipo', e.target.value)} className={`${classesInput()} sm:w-52`}>
            <option value="">Todos os tipos</option>
            {Object.entries(TIPOS).map(([v, t]) => (
              <option key={v} value={v}>
                {t.texto}
              </option>
            ))}
          </select>
        </div>

        <div id="painel-ocorrencias" role="tabpanel" aria-labelledby={`separador-${filtros.estado}`} aria-busy={aCarregar} className="mt-5">
          {aCarregar && pagina === 1 ? (
            <Esqueleto />
          ) : ocorrencias.length === 0 ? (
            <EstadoVazio
              Icone={comFiltros ? IconeOcorrencia : IconeVisto}
              titulo={comFiltros ? 'Nenhuma ocorrência com estes filtros' : filtros.estado === 'ABERTA' ? 'Nada por analisar' : 'Sem ocorrências'}
              texto={comFiltros ? 'Experimente mudar ou limpar os filtros.' : 'Quando alguém comunicar um problema, recebe uma notificação e ele aparece aqui.'}
              acao={
                comFiltros && (
                  <button type="button" onClick={() => setParametros(filtros.estado === 'ABERTA' ? {} : { estado: filtros.estado }, { replace: true })} className="botao-secundario">
                    Limpar filtros
                  </button>
                )
              }
            />
          ) : (
            <>
              <ul className="space-y-3">
                {ocorrencias.map((o) => (
                  <CartaoOcorrencia key={o.id} ocorrencia={o} modo="gestor" />
                ))}
              </ul>
              {haMais && (
                <div className="mt-5 flex justify-center">
                  <button type="button" onClick={() => setPagina((p) => p + 1)} disabled={aCarregar} className="botao-secundario">
                    {aCarregar ? 'A carregar…' : 'Ver mais'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

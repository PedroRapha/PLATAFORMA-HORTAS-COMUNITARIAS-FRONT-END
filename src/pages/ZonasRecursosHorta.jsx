import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import SeparadoresParticipantes from '../components/participantes/SeparadoresParticipantes.jsx';
import SeparadorZonas from '../components/espacos/SeparadorZonas.jsx';
import SeparadorRecursos from '../components/espacos/SeparadorRecursos.jsx';
import { IconeZona, IconeRecurso } from '../components/espacos/IconesEspacos.jsx';

const SEPARADORES = ['zonas', 'recursos'];

// Os filtros por defeito (o separador que NÃO está aberto usa sempre estes)
const SEM_FILTROS = { pesquisa: '', estado: '', categoria: '', ordenar: '' };

export default function ZonasRecursosHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();
  const [parametros, setParametros] = useSearchParams();

  const separador = SEPARADORES.includes(parametros.get('separador')) ? parametros.get('separador') : 'zonas';
  const lidos = {
    pesquisa: parametros.get('pesquisa') ?? '',
    estado: parametros.get('estado') ?? '',
    categoria: parametros.get('categoria') ?? '',
    ordenar: parametros.get('ordenar') ?? '',
  };

  const [nomeHorta, setNomeHorta] = useState('');
  const [resumo, setResumo] = useState({ zonas: null, recursos: null });
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  const abreviacao = perfilAtual?.papel?.abreviacao;
  const gereHortas = abreviacao === 'ADM' || abreviacao === 'GES';

  useEffect(() => {
    let ativo = true;
    obterHorta(idHorta)
      .then(({ ok, corpo }) => ativo && ok && setNomeHorta(corpo.dados.horta.nome))
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [idHorta]);

  // A mensagem de sucesso desaparece sozinha
  useEffect(() => {
    if (!sucesso) return;
    const temporizador = setTimeout(() => setSucesso(''), 6000);
    return () => clearTimeout(temporizador);
  }, [sucesso]);

  // alteracoes: { nome: valor }. Vazio ou null tira o parâmetro do endereço.
  const mudarFiltros = (alteracoes) => {
    const novos = new URLSearchParams(parametros);
    for (const [nome, valor] of Object.entries(alteracoes)) {
      if (valor === null || valor === '') novos.delete(nome);
      else novos.set(nome, String(valor));
    }
    setParametros(novos, { replace: true });
  };

  // Ao mudar de separador, os filtros do outro deixam de fazer sentido: começa limpo
  const mudarSeparador = (valor) => {
    setErro('');
    setParametros(valor === 'zonas' ? {} : { separador: valor }, { replace: true });
  };

  // useCallback: a função é a mesma entre renderizações (os separadores chamam-na ao carregar)
  const resumoZonas = useCallback((r) => setResumo((atual) => ({ ...atual, zonas: r })), []);
  const resumoRecursos = useCallback((r) => setResumo((atual) => ({ ...atual, recursos: r })), []);
  const aoSucesso = useCallback((mensagem) => {
    setErro('');
    setSucesso(mensagem);
  }, []);
  const aoErro = useCallback((mensagem) => setErro(mensagem), []);

  const separadores = [
    { valor: 'zonas', texto: 'Zonas comuns', Icone: IconeZona, total: resumo.zonas?.total },
    { valor: 'recursos', texto: 'Recursos', Icone: IconeRecurso, total: resumo.recursos?.total },
  ];

  const emManutencao = resumo.recursos?.emManutencao ?? 0;

  return (
    <AppLayout caminhoAtual="Zonas comuns e recursos">
      {gereHortas ? (
        <Link to={`/hortas/${idHorta}/talhoes`} className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
          ← {nomeHorta || 'Horta'}
        </Link>
      ) : (
        <Link to="/painel" className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
          ← Painel
        </Link>
      )}

      {/* ---------- Cabeçalho ---------- */}
      <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
        <IconeZona className="pointer-events-none absolute -right-6 -top-8 h-40 w-40 text-principal/10 sm:h-52 sm:w-52" />
        <div className="relative">
          <p className="text-apoio font-semibold uppercase tracking-wider text-principal">{nomeHorta || ' '}</p>
          <h1 className="titulo-pagina mt-1 sm:text-3xl">Zonas comuns e recursos</h1>
          <p className="mt-2 max-w-2xl text-sm text-secundario sm:text-base">
            Os espaços e os equipamentos que todos partilham na horta, e as regras para os usar.
          </p>

          {/* Um resumo curto, para se perceber a horta de relance */}
          {resumo.zonas && resumo.recursos && (
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-contorno bg-superficie px-3 py-1">
                <IconeZona className="h-4 w-4 text-principal" />
                <strong className="font-semibold tabular-nums">{resumo.zonas.total}</strong>
                {resumo.zonas.total === 1 ? 'zona comum' : 'zonas comuns'}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-contorno bg-superficie px-3 py-1">
                <IconeRecurso className="h-4 w-4 text-principal" />
                <strong className="font-semibold tabular-nums">{resumo.recursos.total}</strong>
                {resumo.recursos.total === 1 ? 'recurso em uso' : 'recursos em uso'}
              </li>
              {emManutencao > 0 && (
                <li>
                  <button
                    type="button"
                    onClick={() => setParametros({ separador: 'recursos', estado: 'EM_MANUTENCAO' }, { replace: true })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-aviso/40 bg-aviso-fundo px-3 py-1 text-aviso hover:border-aviso"
                  >
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-aviso" />
                    <strong className="font-semibold tabular-nums">{emManutencao}</strong> em manutenção
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      </header>

      <div className="mt-6 space-y-3 empty:hidden">
        {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
        {erro && <AlertaErro>{erro}</AlertaErro>}
      </div>

      {/* ---------- Separadores ---------- */}
      <section className="cartao mt-6" aria-label="Zonas comuns e recursos">
        <SeparadoresParticipantes
          separadores={separadores}
          atual={separador}
          aoMudar={mudarSeparador}
          idPainel={`painel-${separador}`}
        />

        {/* Os dois ficam montados (o outro só escondido): assim os números dos separadores
            e do cabeçalho estão sempre certos, e voltar a um separador é imediato. */}
        <div id="painel-zonas" role="tabpanel" aria-labelledby="separador-zonas" hidden={separador !== 'zonas'} className="mt-5">
          <SeparadorZonas
            idHorta={idHorta}
            filtros={separador === 'zonas' ? lidos : SEM_FILTROS}
            mudarFiltros={mudarFiltros}
            aoResumo={resumoZonas}
            aoSucesso={aoSucesso}
            aoErro={aoErro}
            terminarSessao={terminarSessao}
          />
        </div>
        <div id="painel-recursos" role="tabpanel" aria-labelledby="separador-recursos" hidden={separador !== 'recursos'} className="mt-5">
          <SeparadorRecursos
            idHorta={idHorta}
            filtros={separador === 'recursos' ? lidos : SEM_FILTROS}
            mudarFiltros={mudarFiltros}
            ehAdministrador={abreviacao === 'ADM'}
            aoResumo={resumoRecursos}
            aoSucesso={aoSucesso}
            aoErro={aoErro}
            terminarSessao={terminarSessao}
          />
        </div>
      </section>
    </AppLayout>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout.jsx";
import {
  classesInput,
  AlertaErro,
} from "../components/gerais/CamposFormulario.jsx";
import { IconePesquisa } from "../components/gerais/Icones.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import EstadoCandidatura from "../components/candidaturas/EstadoCandidatura.jsx";
import {
  NOMES_PAPEL,
  formatarData,
  referencia,
} from "../components/candidaturas/formatosCandidatura.js";
import { listarCandidaturasHorta } from "../services/candidatura.service.js";
import { obterHorta } from "../services/horta.service.js";

// Sem nenhum filtro no endereço, a página abre nas Pendentes (passo 1: "lista de pendentes")
const FILTROS_POR_DEFEITO = { estado: "PENDENTE" };

const ESTADOS = [
  { valor: "PENDENTE", texto: "Pendentes" },
  { valor: "APROVADA", texto: "Aprovadas" },
  { valor: "REPROVADA", texto: "Reprovadas" },
  { valor: "CANCELADA", texto: "Canceladas" },
];

const ORDENACOES = [
  { valor: "submissao_asc", texto: "Submissão: mais antigas primeiro" },
  { valor: "submissao_desc", texto: "Submissão: mais recentes primeiro" },
  { valor: "avaliacao_desc", texto: "Avaliação: mais recentes primeiro" },
  { valor: "avaliacao_asc", texto: "Avaliação: mais antigas primeiro" },
];

function ErroFiltro({ erros }) {
  return erros?.[0] ? (
    <p className="mt-1.5 text-apoio text-erro">{erros[0]}</p>
  ) : null;
}

export default function CandidaturasHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();

  const filtros = {
    estado: parametros.has("estado")
      ? parametros.get("estado")
      : FILTROS_POR_DEFEITO.estado,
    papel: parametros.get("papel") ?? "",
    dataTipo: parametros.get("dataTipo") ?? "submissao",
    de: parametros.get("de") ?? "",
    ate: parametros.get("ate") ?? "",
    ordenar: parametros.get("ordenar") ?? "",
    pesquisa: parametros.get("pesquisa") ?? "",
  };
  // Uma "chave" com todos os filtros: o useEffect volta a carregar quando ela muda
  const chaveFiltros = JSON.stringify(filtros);

  const [nomeHorta, setNomeHorta] = useState("");
  const [candidaturas, setCandidaturas] = useState([]);
  const [contagem, setContagem] = useState({});
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");
  const [errosFiltros, setErrosFiltros] = useState({});

  // A pesquisa tem um estado próprio: só passa para o endereço 300 ms depois da última tecla
  const [textoPesquisa, setTextoPesquisa] = useState(filtros.pesquisa);

  // ---- Mudar um filtro = mudar o endereço ----
  const mudarFiltro = (nome, valor) => {
    const novos = new URLSearchParams(parametros);
    novos.set(nome, valor); // guarda também os vazios (ex.: estado= → "Todos")
    // "replace": as mudanças de filtro não enchem o histórico do botão "Voltar"
    setParametros(novos, { replace: true });
  };

  const limparFiltros = () => {
    setTextoPesquisa("");
    setParametros(new URLSearchParams(FILTROS_POR_DEFEITO), { replace: true });
  };

  useEffect(() => {
    let ativo = true;
    obterHorta(idHorta).then(
      ({ ok, corpo }) => ativo && ok && setNomeHorta(corpo.dados.horta.nome),
    );
    return () => {
      ativo = false;
    };
  }, [idHorta]);

  useEffect(() => {
    if (textoPesquisa === filtros.pesquisa) return;
    const temporizador = setTimeout(
      () => mudarFiltro("pesquisa", textoPesquisa.trim()),
      300,
    );
    return () => clearTimeout(temporizador);
    
  }, [textoPesquisa]);

  
  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    setErro("");
    setErrosFiltros({});

    const atuais = JSON.parse(chaveFiltros);

    listarCandidaturasHorta(idHorta, atuais)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) {
          setCandidaturas(corpo.dados.candidaturas);
          setContagem(corpo.dados.contagem);
        } else if (status === 401) {
          terminarSessao();
        } else if (status === 400 && corpo.erros) {
          setErrosFiltros(corpo.erros);
          setCandidaturas([]);
        } else {
          setErro(
            status === 403
              ? "Não tem permissão para gerir as candidaturas desta horta."
              : (corpo.mensagem ??
                  "Não foi possível carregar as candidaturas."),
          );
        }
      })
      .catch(
        () =>
          ativo &&
          setErro(
            "Não foi possível ligar ao servidor. Verifique a sua ligação.",
          ),
      )
      .finally(() => ativo && setACarregar(false));

    return () => {
      ativo = false;
    };
  }, [idHorta, chaveFiltros, terminarSessao]);

  const totalTodas = Object.values(contagem).reduce((soma, n) => soma + n, 0);
  const filtrosAtivos =
    filtros.estado !== FILTROS_POR_DEFEITO.estado ||
    filtros.papel ||
    filtros.de ||
    filtros.ate ||
    filtros.ordenar ||
    filtros.pesquisa;

  return (
    <AppLayout caminhoAtual="Candidaturas">
      <Link
        to={`/hortas/${idHorta}/talhoes`}
        className="inline-flex py-1 text-sm font-semibold text-principal hover:underline"
      >
        ← {nomeHorta || "Horta"}
      </Link>

      <h1 className="titulo-pagina mt-4 sm:text-3xl">Candidaturas da horta</h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        Avalie as candidaturas recebidas
        {nomeHorta ? ` para a ${nomeHorta}` : ""}.
        {contagem.PENDENTE > 0 && (
          <strong className="text-texto">
            {" "}
            {contagem.PENDENTE === 1
              ? "Há 1 por avaliar."
              : `Há ${contagem.PENDENTE} por avaliar.`}
          </strong>
        )}
      </p>

      {/* ============ Filtros ============ */}
      <section className="cartao mt-6" aria-labelledby="titulo-filtros">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titulo-filtros" className="titulo-seccao">
            Filtrar candidaturas
          </h2>
          {filtrosAtivos && (
            <button
              type="button"
              onClick={limparFiltros}
              className="text-sm font-semibold text-principal hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {/* Uma coluna no telemóvel, duas a partir de "sm", três a partir de "lg" */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Pesquisa (ocupa a largura toda) */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="filtro-pesquisa" className="mb-1.5 block text-sm">
              Candidato
            </label>
            <div className="relative">
              <IconePesquisa className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secundario" />
              <input
                id="filtro-pesquisa"
                type="search"
                value={textoPesquisa}
                onChange={(e) => setTextoPesquisa(e.target.value)}
                placeholder="Nome ou email"
                className={`${classesInput()} pl-10`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="filtro-estado" className="mb-1.5 block text-sm">
              Estado
            </label>
            <select
              id="filtro-estado"
              value={filtros.estado}
              onChange={(e) => mudarFiltro("estado", e.target.value)}
              className={classesInput(errosFiltros.estado)}
            >
              <option value="">Todos os estados ({totalTodas})</option>
              {ESTADOS.map((e) => (
                <option key={e.valor} value={e.valor}>
                  {e.texto} ({contagem[e.valor] ?? 0})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-papel" className="mb-1.5 block text-sm">
              Papel
            </label>
            <select
              id="filtro-papel"
              value={filtros.papel}
              onChange={(e) => mudarFiltro("papel", e.target.value)}
              className={classesInput(errosFiltros.papel)}
            >
              <option value="">Todos os papéis</option>
              <option value="UTILIZADOR_TALHAO">Utilizador de Talhão</option>
              <option value="COLABORADOR">Colaborador</option>
            </select>
          </div>

          <div>
            <label htmlFor="filtro-ordenar" className="mb-1.5 block text-sm">
              Ordenar por
            </label>
            <select
              id="filtro-ordenar"
              value={filtros.ordenar}
              onChange={(e) => mudarFiltro("ordenar", e.target.value)}
              className={classesInput(errosFiltros.ordenar)}
            >
              <option value="">
                Por defeito (pendentes: mais antigas primeiro)
              </option>
              {ORDENACOES.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.texto}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtro-data-tipo" className="mb-1.5 block text-sm">
              Filtrar datas por
            </label>
            <select
              id="filtro-data-tipo"
              value={filtros.dataTipo}
              onChange={(e) => mudarFiltro("dataTipo", e.target.value)}
              className={classesInput(errosFiltros.dataTipo)}
            >
              <option value="submissao">Data de submissão</option>
              <option value="avaliacao">Data de avaliação</option>
            </select>
          </div>

          <div>
            <label htmlFor="filtro-de" className="mb-1.5 block text-sm">
              De
            </label>
            <input
              id="filtro-de"
              type="date"
              value={filtros.de}
              max={filtros.ate || undefined}
              onChange={(e) => mudarFiltro("de", e.target.value)}
              className={classesInput(errosFiltros.de)}
            />
            <ErroFiltro erros={errosFiltros.de} />
          </div>

          <div>
            <label htmlFor="filtro-ate" className="mb-1.5 block text-sm">
              Até
            </label>
            <input
              id="filtro-ate"
              type="date"
              value={filtros.ate}
              min={filtros.de || undefined}
              onChange={(e) => mudarFiltro("ate", e.target.value)}
              className={classesInput(errosFiltros.ate)}
            />
            <ErroFiltro erros={errosFiltros.ate} />
          </div>
        </div>

        <p className="mt-4 text-apoio text-secundario">
          Os dias «De» e «Até» são incluídos. Pode preencher só um deles. Um
          intervalo na data de avaliação deixa de fora as candidaturas por
          avaliar.
        </p>
      </section>

      <AlertaErro>{erro}</AlertaErro>

      {/* ============ Lista ============ */}
      <section className="cartao mt-6" aria-labelledby="titulo-recebidas">
        <h2 id="titulo-recebidas" className="titulo-seccao">
          Candidaturas recebidas
        </h2>

        <div aria-live="polite">
          {aCarregar ? (
            <p className="mt-4 text-sm text-secundario">A carregar…</p>
          ) : candidaturas.length === 0 ? (
            <p className="mt-4 text-sm text-secundario">
              {filtrosAtivos
                ? "Nenhuma candidatura corresponde aos filtros escolhidos."
                : "Não há candidaturas por avaliar nesta horta."}
            </p>
          ) : (
            <>
              <ul className="mt-5 space-y-4">
                {candidaturas.map((c) => (
                  <li key={c.id}>
                    {/* Guarda os filtros atuais, para o "Voltar" da candidatura os repor */}
                    <Link
                      to={`/hortas/${idHorta}/candidaturas/${c.id}`}
                      state={{ filtros: parametros.toString() }}
                      className="block rounded-cartao border border-contorno p-4 transition-colors hover:border-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-apoio text-secundario">
                            {referencia(c.id)}
                          </p>
                          <p className="truncate font-semibold">
                            {c.candidato.nomeCompleto}
                          </p>
                        </div>
                        <EstadoCandidatura estado={c.estado} />
                      </div>

                      <dl className="mt-3 grid grid-cols-1 gap-y-1.5 text-sm sm:grid-cols-[8rem_1fr]">
                        <dt className="text-secundario">Papel</dt>
                        <dd>{NOMES_PAPEL[c.papelPretendido]}</dd>
                        <dt className="text-secundario">Submissão</dt>
                        <dd>{formatarData(c.submetidoEm)}</dd>
                        <dt className="text-secundario">Avaliação</dt>
                        <dd>
                          {c.avaliadoEm ? (
                            formatarData(c.avaliadoEm)
                          ) : (
                            <span className="text-aviso">Por avaliar</span>
                          )}
                        </dd>
                      </dl>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-apoio text-secundario">
                {candidaturas.length} candidatura
                {candidaturas.length === 1 ? "" : "s"}
              </p>
            </>
          )}
        </div>
      </section>
    </AppLayout>
  );
}

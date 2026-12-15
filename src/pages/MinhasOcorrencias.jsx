import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout.jsx";
import {
  AlertaErro,
  AlertaSucesso,
} from "../components/gerais/CamposFormulario.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import {
  Segmentado,
  EstadoVazio,
} from "../components/zonasRecursos/FiltrosEspacos.jsx";
import { IconeMais } from "../components/zonasRecursos/IconesEspacos.jsx";
import CartaoOcorrencia from "../components/ocorrencias/CartaoOcorrencia.jsx";
import { IconeOcorrencia } from "../components/ocorrencias/IconesOcorrencias.jsx";
import { listarMinhas } from "../services/ocorrencias.service.js";

const ESTADOS = ["TODAS", "ABERTA", "EM_ANALISE", "RESOLVIDA"];
const TEXTOS = {
  TODAS: "Todas",
  ABERTA: "Abertas",
  EM_ANALISE: "Em análise",
  RESOLVIDA: "Resolvidas",
};

export default function MinhasOcorrencias() {
  const { terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();
  const idHorta = perfilAtual?.horta?.id;
  const { state } = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const estado = ESTADOS.includes(parametros.get("estado"))
    ? parametros.get("estado")
    : "TODAS";

  const [ocorrencias, setOcorrencias] = useState([]);
  const [contagem, setContagem] = useState(null);
  const [paginacao, setPaginacao] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");
  const sucesso = state?.sucesso ?? ""; // ex.: "Ocorrência OC-003 removida."

  useEffect(() => setPagina(1), [estado]);

  useEffect(() => {
    let ativo = true;
    setACarregar(true);
    listarMinhas(estado, pagina)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok)
          return setErro(
            corpo.mensagem ?? "Não foi possível carregar as ocorrências.",
          );
        setOcorrencias((atuais) =>
          pagina === 1
            ? corpo.dados.ocorrencias
            : [...atuais, ...corpo.dados.ocorrencias],
        );
        setContagem(corpo.dados.contagem);
        setPaginacao(corpo.dados.paginacao);
        setErro("");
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
  }, [estado, pagina, terminarSessao]);

  const botaoComunicar = idHorta && (
    <Link
      to={`/hortas/${idHorta}/ocorrencias/nova`}
      className="botao-principal inline-flex shrink-0 items-center justify-center gap-2"
    >
      <IconeMais className="h-4 w-4" />
      Comunicar ocorrência
    </Link>
  );

  const haMais = paginacao && paginacao.pagina < paginacao.totalPaginas;

  return (
    <AppLayout caminhoAtual="Ocorrências">
      <div className="max-w-3xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="titulo-pagina">Minhas ocorrências</h1>
            <p className="mt-1 text-sm text-secundario">
              Comunique problemas na horta e acompanhe o tratamento pelo Gestor.
            </p>
          </div>
          {botaoComunicar}
        </header>

        <div className="mt-4 space-y-3" aria-live="polite">
          {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
          {erro && <AlertaErro>{erro}</AlertaErro>}
        </div>

        <div className="mt-6">
          <Segmentado
            rotulo="Filtrar por estado"
            opcoes={ESTADOS.map((e) => ({
              valor: e,
              texto: TEXTOS[e],
              total: contagem?.[e],
            }))}
            valor={estado}
            aoMudar={(e) =>
              setParametros(e === "TODAS" ? {} : { estado: e }, {
                replace: true,
              })
            }
          />
        </div>

        <div className="mt-5" aria-busy={aCarregar}>
          {aCarregar && pagina === 1 ? (
            <Esqueleto />
          ) : ocorrencias.length === 0 ? (
            <EstadoVazio
              Icone={IconeOcorrencia}
              titulo={
                estado === "TODAS"
                  ? "Ainda não comunicou ocorrências"
                  : `Nenhuma ocorrência ${TEXTOS[estado].toLowerCase().replace(/s$/, "")}`
              }
              texto="Viu uma fuga de água, uma ferramenta partida ou uma praga? Comunique ao Gestor da horta."
              acao={estado === "TODAS" && botaoComunicar}
            />
          ) : (
            <>
              <ul className="space-y-3">
                {ocorrencias.map((o) => (
                  <CartaoOcorrencia key={o.id} ocorrencia={o} />
                ))}
              </ul>
              {haMais && (
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setPagina((p) => p + 1)}
                    disabled={aCarregar}
                    className="botao-secundario"
                  >
                    {aCarregar ? "A carregar…" : "Ver mais"}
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

export function Esqueleto() {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="flex animate-pulse gap-4 rounded-cartao border border-contorno bg-superficie p-5 motion-reduce:animate-none"
        >
          <span className="h-11 w-11 shrink-0 rounded-controle bg-suave" />
          <span className="flex-1 space-y-2.5">
            <span className="block h-3 w-32 rounded bg-suave" />
            <span className="block h-4 w-1/2 rounded bg-suave" />
            <span className="block h-3 w-2/5 rounded bg-suave" />
          </span>
        </li>
      ))}
    </ul>
  );
}

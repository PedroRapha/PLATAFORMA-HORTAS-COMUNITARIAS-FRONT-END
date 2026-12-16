import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout.jsx";
import FormularioHorta, {
  hortaParaFormulario,
  calcularAlteracoesHorta,
} from "../components/gestaoHorta/FormularioHorta.jsx";
import SeccaoGestor from "../components/gestaoHorta/SeccaoGestor.jsx";
import SeccaoFotoHorta from "../components/gestaoHorta/SeccaoFotoHorta.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import { obterHorta, atualizarHorta } from "../services/horta.service.js";
import {
  AlertaErro,
  AlertaSucesso,
} from "../components/gerais/CamposFormulario.jsx";
import { IconeSetaEsquerda } from "../components/gerais/Icones.jsx";

/* ---------- Formatação para o modo de leitura ---------- */

const vazio = <span className="text-secundario">Não indicado</span>;
const ouVazio = (valor) => (valor == null || valor === "" ? vazio : valor);
const formatarArea = (area) =>
  area == null ? vazio : `${area.toLocaleString("pt-PT")} m²`;

// Um par "rótulo → valor" do modo de leitura
function Dado({ rotulo, children, largo = false }) {
  return (
    <div className={largo ? "sm:col-span-2" : undefined}>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-1 text-sm font-medium">{children}</dd>
    </div>
  );
}

export default function DetalheHorta() {
  const { idHorta } = useParams(); // o :idHorta do endereço (texto, ex.: "12")
  const location = useLocation();
  const { utilizador, terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();

  // Só o Administrador vê os botões do Gestor. (A API confirma sempre: RNF001.)
  const eAdministrador = perfilAtual?.papel?.abreviacao === "ADM";

  // ---- Estado da página ----
  const [horta, setHorta] = useState(null);
  const [estado, setEstado] = useState("a-carregar"); // 'a-carregar' | 'pronto' | 'erro'
  const [mensagemCarregar, setMensagemCarregar] = useState("");

  const [valores, setValores] = useState(hortaParaFormulario(null));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  // Mensagem vinda do registo (NovaHorta) ou de uma edição
  const [mensagemSucesso, setMensagemSucesso] = useState(
    location.state?.mensagem ?? "",
  );
  const [aEnviar, setAEnviar] = useState(false);

  // ---- Alternar entre consulta e edição dos dados da horta -----
  const [parametros, setParametros] = useSearchParams();
  // O parâmetro editar=1 permite abrir diretamente o formulário
  // pelo botão de “A minha horta”, reutilizando esta página.
  // Ao guardar ou cancelar, remove-se esse parâmetro para voltar à consulta.
  const aEditar = parametros.get('editar') === '1';

  function definirEdicao(ativa) {
    setParametros((anteriores) => {
      const novos = new URLSearchParams(anteriores);

      if (ativa) {
        novos.set('editar', '1');
      } else {
        novos.delete('editar');
      }

      return novos;
    }, { replace: true });
  }

  // ---- Carregar a horta ----
  useEffect(() => {
    let ativo = true;
    setEstado("a-carregar");

    obterHorta(idHorta)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;

        if (ok) {
          setHorta(corpo.dados.horta);
          // Preenche também o formulário quando a edição é aberta diretamente pelo URL.
          setValores(hortaParaFormulario(corpo.dados.horta));
          setEstado("pronto");
          return;
        }
        if (status === 401) {
          terminarSessao();
          return;
        }
        // 400 (id inválido), 403 (sem permissão), 404 (não existe)
        setMensagemCarregar(
          status === 403
            ? "Não tem permissão para gerir esta horta."
            : status === 404 || status === 400
              ? "Esta horta não existe."
              : (corpo.mensagem ?? "Não foi possível carregar a horta."),
        );
        setEstado("erro");
      })
      .catch(() => {
        if (!ativo) return;
        setMensagemCarregar(
          "Não foi possível ligar ao servidor. Verifique a sua ligação.",
        );
        setEstado("erro");
      });

    return () => {
      ativo = false;
    };
  }, [idHorta, terminarSessao]);

  // ---- Edição ----

  const comecarEdicao = () => {
    setValores(hortaParaFormulario(horta)); // preenche com os dados ATUAIS
    setErros({});
    setErroGeral("");
    setMensagemSucesso("");
    definirEdicao(true);
  };

  const cancelarEdicao = () => {
    setErros({});
    setErroGeral("");
    definirEdicao(false);
  };

  const alterar = (e) => {
    const { name, value } = e.target;
    setValores((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name])
      setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral("");

    // Só envia o que mudou. Nada mudou? Volta ao modo de leitura sem pedir nada à API.
    const alteracoes = calcularAlteracoesHorta(valores, horta);
    if (Object.keys(alteracoes).length === 0) {
      definirEdicao(false);
      return;
    }

    setAEnviar(true);
    try {
      const { ok, status, corpo } = await atualizarHorta(horta.id, alteracoes);

      if (ok) {
        setHorta(corpo.dados.horta); // a API devolve a horta já atualizada
        setMensagemSucesso("Os dados da horta foram atualizados.");
        definirEdicao(false);
        return;
      }
      if (status === 400 || (status === 409 && corpo.erros)) {
        setErros(corpo.erros ?? {});
        if (corpo.mensagem) setErroGeral(corpo.mensagem);
        return;
      }
      if (status === 401) {
        terminarSessao();
        return;
      }
      setErroGeral(
        corpo.mensagem ??
        "Não foi possível guardar as alterações. Tente novamente.",
      );
    } catch {
      setErroGeral(
        "Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.",
      );
    } finally {
      setAEnviar(false);
    }
  };

  /* ------------------------------------------------------------------ */

  return (
    <AppLayout
      caminhoAtual={horta?.nome ?? "Horta"}
      utilizador={utilizador}
      aoSair={terminarSessao}
    >
      <Link
        to="/hortas"
        className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-principal hover:underline"
      >
        <IconeSetaEsquerda tamanho={16} />
        Hortas
      </Link>

      {estado === "a-carregar" && (
        <p className="mt-6 text-sm text-secundario">A carregar a horta…</p>
      )}

      {estado === "erro" && (
        <section className="cartao mt-6">
          <p className="font-semibold">{mensagemCarregar}</p>
          <Link to="/hortas" className="botao-secundario mt-4">
            Voltar às hortas
          </Link>
        </section>
      )}

      {estado === "pronto" && horta && (
        <>
          <h1 className="titulo-pagina mt-4 break-words sm:text-3xl">
            {horta.nome}
          </h1>

          {!aEditar && <AlertaSucesso>{mensagemSucesso}</AlertaSucesso>}

          {/* ============ Dados da horta ============ */}
          <section className="cartao mt-6" aria-labelledby="titulo-dados-horta">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="titulo-dados-horta" className="titulo-seccao">
                Dados da horta
              </h2>
              {!aEditar && (
                <button
                  type="button"
                  onClick={comecarEdicao}
                  className="botao-secundario"
                >
                  Editar dados
                </button>
              )}
            </div>

            {aEditar ? (
              /* ---------- MODO DE EDIÇÃO ---------- */
              <form onSubmit={guardar} noValidate className="mt-6">
                <AlertaErro>{erroGeral}</AlertaErro>
                <div className="mt-2">
                  <FormularioHorta
                    valores={valores}
                    erros={erros}
                    aoAlterar={alterar}
                  />
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cancelarEdicao}
                    disabled={aEnviar}
                    className="botao-secundario order-2 sm:order-1"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={aEnviar}
                    className="botao-principal order-1 sm:order-2"
                  >
                    {aEnviar ? "A guardar…" : "Guardar alterações"}
                  </button>
                </div>
              </form>
            ) : (
              /* ---------- MODO DE LEITURA ---------- */
              <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                <Dado rotulo="Morada" largo>
                  {horta.moradaLn1}
                  {horta.moradaLn2 && (
                    <span className="block">{horta.moradaLn2}</span>
                  )}
                </Dado>
                <Dado rotulo="Código postal">
                  {horta.codPostal}
                  {horta.codigoPostal?.localidade
                    ? ` ${horta.codigoPostal.localidade}`
                    : ""}
                </Dado>
                <Dado rotulo="Coordenadas GPS">
                  {horta.latitude != null && horta.longitude != null ? (
                    <>
                      {horta.latitude}, {horta.longitude}
                      {/* Ligação para ver no mapa (abre noutro separador) */}
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${horta.latitude}&mlon=${horta.longitude}#map=17/${horta.latitude}/${horta.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 font-semibold text-principal hover:underline"
                      >
                        Ver no mapa
                      </a>
                    </>
                  ) : (
                    vazio
                  )}
                </Dado>
                <Dado rotulo="Área total">{formatarArea(horta.areaTotal)}</Dado>
                <Dado rotulo="Tipo de solo">{ouVazio(horta.tipoSolo)}</Dado>
                <Dado rotulo="Fonte de água principal">
                  {ouVazio(horta.fonteAguaPrincipal)}
                </Dado>
                <Dado rotulo="Horário de funcionamento">
                  {ouVazio(horta.horarioFuncionamento)}
                </Dado>
              </dl>
            )}
          </section>

          <section className="cartao mt-6" aria-labelledby="titulo-regras">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="titulo-regras" className="titulo-seccao">
                  Regras da horta
                </h2>
                <p className="mt-1 text-sm text-secundario">
                  As regras que os candidatos leem e aceitam ao submeter uma
                  candidatura.
                </p>
              </div>
              <Link
                to={`/hortas/${horta.id}/regulamento`}
                className="botao-secundario"
              >
                Ver e publicar regras
              </Link>
            </div>
          </section>

          {/* ============ Foto da horta ============ */}
          {/* Quando a foto muda, a secção devolve a horta atualizada e a página guarda-a */}
          <SeccaoFotoHorta
            horta={horta}
            aoAtualizar={setHorta}
            aoSessaoExpirada={terminarSessao}
          />

          {/* ============ Gestor da horta ============ */}
          <SeccaoGestor
            idHorta={horta.id}
            podeGerir={eAdministrador}
            aoSessaoExpirada={terminarSessao}
          />
        </>
      )}
    </AppLayout>
  );
}

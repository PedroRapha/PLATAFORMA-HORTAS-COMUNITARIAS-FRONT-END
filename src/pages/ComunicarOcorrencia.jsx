import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout.jsx";
import { AlertaErro } from "../components/gerais/CamposFormulario.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { BotaoEnviar } from "../components/zonasRecursos/JanelaModal.jsx";
import { IconeVoltar } from "../components/reservas/IconesReservas.jsx";
import FormularioOcorrencia from "../components/ocorrencias/FormularioOcorrencia.jsx";
import ResumoOcorrencia from "../components/ocorrencias/ResumoOcorrencia.jsx";
import { validarOcorrencia } from "../components/ocorrencias/formatosOcorrencia.js";
import {
  obterOpcoes,
  obterOcorrencia,
  comunicarOcorrencia,
  editarOcorrencia,
  enviarFoto,
} from "../services/ocorrencias.service.js";

const VAZIO = {
  local: "NENHUM",
  idLocal: "",
  tipo: "",
  titulo: "",
  descricao: "",
  urgencia: "",
  foto: null,
};

// Os campos do servidor que se mostram no formulário (os outros vão para o alerta geral)
const CAMPOS = ["tipo", "titulo", "descricao", "urgencia", "idLocal", "foto"];

export default function ComunicarOcorrencia() {
  const { idHorta: idHortaRota, idOcorrencia } = useParams();
  const aEditar = Boolean(idOcorrencia);
  const { terminarSessao } = useAuth();
  const navegar = useNavigate();

  const [passo, setPasso] = useState("preencher"); // 'preencher' | 'rever'
  const [valores, setValores] = useState(VAZIO);
  const [opcoes, setOpcoes] = useState(null);
  const [idHorta, setIdHorta] = useState(
    idHortaRota ? Number(idHortaRota) : null,
  );
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [aCarregar, setACarregar] = useState(true);
  const [aEnviar, setAEnviar] = useState(false);

  // Carrega as opções da horta (e, ao editar, a ocorrência primeiro, para saber de que horta é)
  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        let horta = idHortaRota ? Number(idHortaRota) : null;
        if (aEditar) {
          const { ok, status, corpo } = await obterOcorrencia(idOcorrencia);
          if (status === 401) return terminarSessao();
          if (!ok)
            throw new Error(corpo.mensagem ?? "Ocorrência não encontrada.");
          const o = corpo.dados.ocorrencia;
          if (!o.podeEditar)
            throw new Error(
              "Esta ocorrência já está a ser tratada pelo Gestor e não pode ser alterada.",
            );
          horta = o.idHorta;
          if (ativo) {
            setValores({
              local: o.local?.tipo ?? "NENHUM",
              idLocal: o.local?.id ?? "",
              tipo: o.tipo,
              titulo: o.titulo,
              descricao: o.descricao,
              urgencia: o.urgencia,
              foto: o.foto ? { url: o.foto } : null,
            });
          }
        }
        const { ok, status, corpo } = await obterOpcoes(horta);
        if (status === 401) return terminarSessao();
        if (!ok)
          throw new Error(corpo.mensagem ?? "Não tem acesso a esta horta.");
        if (ativo) {
          setIdHorta(horta);
          setOpcoes(corpo.dados);
        }
      } catch (e) {
        if (ativo)
          setErroGeral(e.message || "Não foi possível ligar ao servidor.");
      } finally {
        if (ativo) setACarregar(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [aEditar, idOcorrencia, idHortaRota, terminarSessao]);

  // Muda alguns campos e apaga os erros desses campos
  const mudar = (alteracoes) => {
    setValores((v) => ({ ...v, ...alteracoes }));
    setErros((e) => {
      const novos = { ...e };
      Object.keys(alteracoes).forEach((c) => delete novos[c]);
      if ("local" in alteracoes) delete novos.idLocal;
      return novos;
    });
  };

  const irParaRever = () => {
    const encontrados = validarOcorrencia(valores);
    setErros(encontrados);
    if (Object.keys(encontrados).length) {
      // Leva o foco ao primeiro campo com erro
      setTimeout(
        () =>
          document
            .querySelector('[aria-invalid="true"], .border-erro\\/50')
            ?.scrollIntoView({ behavior: "smooth", block: "center" }),
        0,
      );
      return;
    }
    setPasso("rever");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const confirmar = async () => {
    setAEnviar(true);
    setErroGeral("");
    try {
      // 1) A fotografia nova vai primeiro para o Cloudinary
      let foto;
      if (valores.foto?.ficheiro)
        foto = await enviarFoto(idHorta, valores.foto.ficheiro);
      else if (valores.foto?.url)
        foto = aEditar ? undefined : valores.foto.url; // a que já estava: não muda
      else foto = aEditar ? null : undefined; // tirada (na edição) ou nenhuma

      const dados = {
        tipo: valores.tipo,
        titulo: valores.titulo.trim(),
        descricao: valores.descricao.trim(),
        urgencia: valores.urgencia,
        local: valores.local,
        ...(valores.local !== "NENHUM" && { idLocal: valores.idLocal }),
        ...(foto !== undefined && { foto }),
      };

      // 2) A ocorrência
      const { ok, status, corpo } = aEditar
        ? await editarOcorrencia(idOcorrencia, dados)
        : await comunicarOcorrencia(idHorta, dados);
      if (status === 401) return terminarSessao();
      if (ok) {
        navegar(`/ocorrencias/${corpo.dados.ocorrencia.id}`, {
          state: { sucesso: corpo.mensagem },
        });
        return;
      }

      // Erros por campo → volta ao formulário com eles assinalados
      const porCampo = Object.fromEntries(
        Object.entries(corpo.erros ?? {})
          .filter(([c]) => CAMPOS.includes(c))
          .map(([c, m]) => [c, m[0]]),
      );
      if (Object.keys(porCampo).length) {
        setErros(porCampo);
        setPasso("preencher");
      }
      setErroGeral(
        corpo.mensagem ??
          (Object.keys(porCampo).length
            ? "Reveja os campos assinalados."
            : "Não foi possível guardar."),
      );
    } catch (e) {
      setErroGeral(
        e.message ||
          "Não foi possível ligar ao servidor. Verifique a sua ligação.",
      );
    } finally {
      setAEnviar(false);
    }
  };

  const voltarPara = aEditar ? `/ocorrencias/${idOcorrencia}` : "/ocorrencias";

  return (
    <AppLayout
      caminhoAtual={`Ocorrências / ${aEditar ? "Editar" : "Comunicar"}`}
    >
      <div className="mx-auto max-w-3xl">
        <Link
          to={voltarPara}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-principal hover:underline"
        >
          <IconeVoltar className="h-4 w-4" />
          {aEditar ? "Voltar à ocorrência" : "Minhas ocorrências"}
        </Link>

        <header className="relative mt-4 overflow-hidden rounded-cartao border border-contorno bg-linear-to-br from-suave via-superficie to-superficie p-5 sm:p-7">
          <h1 className="titulo-pagina">
            {aEditar ? "Editar ocorrência" : "Comunicar ocorrência"}
          </h1>
          <p className="mt-1 text-sm text-secundario">
            Descreva o problema para que o Gestor o possa analisar e dar
            resposta.
          </p>
        </header>

        {/* Os dois passos */}
        <ol
          className="mt-5 flex items-center gap-3 text-sm"
          aria-label="Passos"
        >
          {[
            { id: "preencher", texto: "Preencher" },
            { id: "rever", texto: "Rever e confirmar" },
          ].map((p, i) => {
            const atual = passo === p.id;
            const feito = passo === "rever" && p.id === "preencher";
            return (
              <li
                key={p.id}
                className="flex items-center gap-2"
                aria-current={atual ? "step" : undefined}
              >
                {i > 0 && (
                  <span aria-hidden="true" className="h-px w-8 bg-contorno" />
                )}
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-apoio font-semibold ${
                    atual
                      ? "bg-principal text-superficie"
                      : feito
                        ? "bg-suave text-principal"
                        : "border border-contorno bg-superficie text-secundario"
                  }`}
                >
                  {feito ? "✓" : i + 1}
                </span>
                <span className={atual ? "font-semibold" : "text-secundario"}>
                  {p.texto}
                </span>
              </li>
            );
          })}
        </ol>

        {erroGeral && (
          <div className="mt-5">
            <AlertaErro>{erroGeral}</AlertaErro>
          </div>
        )}

        {aCarregar ? (
          <div
            className="mt-6 h-96 animate-pulse rounded-cartao bg-suave motion-reduce:animate-none"
            aria-label="A carregar"
          />
        ) : (
          opcoes && (
            <div className="mt-6">
              {passo === "preencher" ? (
                <FormularioOcorrencia
                  valores={valores}
                  aoMudar={mudar}
                  opcoes={opcoes}
                  erros={erros}
                  desativado={aEnviar}
                />
              ) : (
                <ResumoOcorrencia valores={valores} opcoes={opcoes} />
              )}

              {/* Os botões, sempre visíveis em baixo no telemóvel */}
              <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex flex-col-reverse gap-2 border-t border-contorno bg-fundo/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:flex-row sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
                {passo === "preencher" ? (
                  <>
                    <Link
                      to={voltarPara}
                      className="botao-secundario inline-flex justify-center"
                    >
                      Cancelar
                    </Link>
                    <button
                      type="button"
                      onClick={irParaRever}
                      className="botao-principal"
                    >
                      Rever ocorrência
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setPasso("preencher")}
                      disabled={aEnviar}
                      className="botao-secundario"
                    >
                      Corrigir
                    </button>
                    <BotaoEnviar
                      type="button"
                      onClick={confirmar}
                      aEnviar={aEnviar}
                      texto={
                        aEditar ? "Guardar alterações" : "Comunicar ocorrência"
                      }
                      textoAEnviar={
                        valores.foto?.ficheiro
                          ? "A enviar a fotografia…"
                          : "A enviar…"
                      }
                    />
                  </>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </AppLayout>
  );
}

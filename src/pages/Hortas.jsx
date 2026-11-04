import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import { listarHortas } from "../services/horta.service.js";
import {
  classesInput,
  AlertaErro,
} from "../components/gerais/CamposFormulario.jsx";
import ImagemHorta from "../components/gestaoHorta/ImagemHorta.jsx";
import {
  IconeMais,
  IconeMapaPin,
  IconePesquisa,
} from "../components/gerais/Icones.jsx";

export default function Hortas() {
  const { utilizador, terminarSessao } = useAuth();
  const { perfilAtual, aValidarPapeis } = usePapeis();

  const [pesquisa, setPesquisa] = useState("");
  const [hortas, setHortas] = useState([]);
  const [podeCriar, setPodeCriar] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");

  // ---- Carregar a lista (e voltar a carregar quando a pesquisa muda) ----
  useEffect(() => {
    let ativo = true;
    setACarregar(true);

    // "Debounce": espera 300 ms depois da última tecla antes de pedir à API.
    // Na primeira vez (pesquisa vazia) não espera.
    const atraso = pesquisa ? 300 : 0;

    const temporizador = setTimeout(async () => {
      try {
        const { ok, status, corpo } = await listarHortas(pesquisa.trim());
        if (!ativo) return;

        if (ok) {
          setHortas(corpo.dados.hortas);
          setPodeCriar(corpo.dados.podeCriarHortas);
          setErro("");
        } else if (status === 401) {
          terminarSessao();
        } else {
          setErro(corpo.mensagem ?? "Não foi possível carregar as hortas.");
        }
      } catch {
        if (ativo)
          setErro(
            "Não foi possível ligar ao servidor. Verifique a sua ligação.",
          );
      } finally {
        if (ativo) setACarregar(false);
      }
    }, atraso);

    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [pesquisa, terminarSessao]);

  const abreviacao = perfilAtual?.papel?.abreviacao;

  console.log('Hortas →', { aValidarPapeis, abreviacao, perfilAtual });

  if (aValidarPapeis) {
    return (
      <AppLayout caminhoAtual="Hortas" utilizador={utilizador} aoSair={terminarSessao}>
        <p className="text-sm text-secundario">A carregar…</p>
      </AppLayout>
    );
  }

    // Enquanto os papéis carregam, ainda não se sabe o perfil: não redireciona já
    if (!aValidarPapeis && abreviacao !== "ADM") {
      // O Gestor vai para a sua horta; os outros, para o painel
      const destino = abreviacao === "GES" && perfilAtual.horta?.id? `/hortas/${perfilAtual.horta.id}/talhoes`: "/painel";
      return <Navigate to={destino} replace />;
    }

  return (
    <AppLayout
      caminhoAtual="Hortas"
      utilizador={utilizador}
      aoSair={terminarSessao}
    >
      {/* Título + botão "Registar horta" (só para quem tem a permissão horta:criar) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina sm:text-3xl">Hortas</h1>
          <p className="mt-2 text-sm text-secundario sm:text-base">
            Consulte, registe e configure as hortas comunitárias da plataforma.
          </p>
        </div>
        {podeCriar && (
          <Link to="/hortas/nova" className="botao-principal">
            <IconeMais tamanho={16} />
            Registar horta
          </Link>
        )}
      </div>

      {/* Pesquisa pelo nome */}
      <div className="mt-6 max-w-md">
        <label htmlFor="pesquisa-horta" className="sr-only">
          Pesquisar hortas pelo nome
        </label>
        <div className="relative">
          <IconePesquisa className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secundario" />
          <input
            id="pesquisa-horta"
            type="search"
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            placeholder="Pesquisar pelo nome"
            className={`${classesInput()} pl-10`}
          />
        </div>
      </div>

      <AlertaErro>{erro}</AlertaErro>

      {/* aria-live: os leitores de ecrã anunciam quando a lista muda */}
      <div className="mt-6" aria-live="polite">
        {aCarregar && hortas.length === 0 ? (
          <p className="text-sm text-secundario">A carregar as hortas…</p>
        ) : hortas.length === 0 && !erro ? (
          /* Lista vazia: a mensagem depende do motivo */
          <section className="cartao text-center">
            <p className="font-semibold">
              {pesquisa
                ? `Nenhuma horta corresponde a "${pesquisa}".`
                : podeCriar
                  ? "Ainda não há hortas registadas."
                  : "Não tem hortas associadas."}
            </p>
            {!pesquisa && podeCriar && (
              <Link to="/hortas/nova" className="botao-principal mt-4">
                Registar a primeira horta
              </Link>
            )}
          </section>
        ) : (
          /* Uma coluna no telemóvel, duas a partir de "md", três a partir de "xl" */
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hortas.map((horta) => (
              <li key={horta.id}>
                {/* O cartão inteiro é uma ligação para o detalhe.
                    p-0 + overflow-hidden: a imagem encosta às bordas e segue os cantos arredondados */}
                <Link
                  to={`/hortas/${horta.id}/talhoes`}
                  className="cartao group flex h-full flex-col overflow-hidden p-0 transition-colors hover:border-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal"
                >
                  {/* 1. Imagem em cima (ou a imagem por defeito) */}
                  <ImagemHorta
                    fotoUrl={horta.fotoUrl}
                    className="border-b border-contorno"
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start gap-2">
                      <IconeMapaPin className="mt-0.5 shrink-0 text-principal" />
                      <h2 className="font-semibold leading-snug group-hover:text-principal">
                        {horta.nome}
                      </h2>
                    </div>

                    {/* 3. Rua */}
                    <p className="mt-1 pl-6.5 text-apoio text-secundario">
                      {horta.moradaLn1}
                    </p>

                    {/* 4. Gestor (ou o aviso de que não tem, útil para o Administrador) */}
                    <p className="mt-auto pt-4 text-apoio">
                      {horta.gestor ? (
                        <>
                          <span className="text-secundario">Gestor: </span>
                          <span className="font-medium">
                            {horta.gestor.nomeCompleto}
                          </span>
                        </>
                      ) : (
                        <span className="text-aviso">Sem Gestor atribuído</span>
                      )}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}

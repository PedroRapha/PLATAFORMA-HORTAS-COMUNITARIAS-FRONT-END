import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import EstadoTalhao from "../components/gestaoTalhao/EstadoTalhao.jsx";
import {
  AlertaErro,
  AlertaSucesso,
  classesInput,
} from "../components/gerais/CamposFormulario.jsx";

import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";

import { obterHorta } from "../services/horta.service.js";
import { listarTalhoesPorHorta } from "../services/talhao.service.js";

const opcoesEstadoTalhao = [
  { valor: 'ATUAIS', texto: 'Atuais' },
  { valor: 'TODOS', texto: 'Todos' },
  { valor: 'DISPONIVEL', texto: 'Disponíveis' },
  { valor: 'OCUPADO', texto: 'Ocupados' },
  { valor: 'INDISPONIVEL', texto: 'Indisponíveis' },
  { valor: 'EM_DESCANSO', texto: 'Em descanso' },
  { valor: 'ARQUIVADO', texto: 'Arquivados' },
];

export default function TalhoesHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();
  const location = useLocation();

  const [estado, setEstado] = useState('ATUAIS');
  const [horta, setHorta] = useState(null);
  const [talhoes, setTalhoes] = useState([]);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  const papel = perfilAtual?.papel?.abreviacao;

  //decide a apresentação. A autorização real continua no back-end
  const podeGerir =
    papel === "ADM" ||
    (papel === "GES" && Number(perfilAtual?.horta?.id) === Number(idHorta));

  useEffect(() => {
    let aceitaResultado = true;

    const carregar = async () => {
      setACarregar(true);
      setErro('');
      setHorta(null);
      setTalhoes([]);

      try {
        const [respostaHorta, respostaTalhoes] = await Promise.all([
          obterHorta(idHorta),
          listarTalhoesPorHorta(idHorta, estado),
        ]);

        if (!aceitaResultado) return;

        if (respostaHorta.status === 401 || respostaTalhoes.status === 401) {
          terminarSessao();
          return;
        }

        const falha = !respostaHorta.ok
          ? respostaHorta
          : !respostaTalhoes.ok
            ? respostaTalhoes
            : null;

        if (falha) {
          setErro(
              falha.corpo.mensagem ?? "Não foi possível carregar os talhões.",
          );
          return;
        }

        const hortaRecebida = respostaHorta.corpo.dados?.horta;
        const talhoesRecebidos = respostaTalhoes.corpo.dados?.talhoes;

        if (!hortaRecebida || !Array.isArray(talhoesRecebidos)) {
          setErro('O servidor devolveu uma resposta inválida.');
          return;
        }

        setHorta(hortaRecebida);
        setTalhoes(talhoesRecebidos);
      } catch {
        if (aceitaResultado) {
          setErro("Não foi possível ligar ao servidor.");
        }
      } finally {
        if (aceitaResultado) {
          setACarregar(false);
        }
      }
    };

    carregar();

    return () => {
      aceitaResultado = false;
    };
  }, [idHorta, estado, tentativa, terminarSessao]);

  return (
    <AppLayout caminhoAtual="Talhões">
      {papel === "ADM" && (
        <Link
          to="/hortas"
          className="font-semibold text-principal hover:underline"
        >
          ← Hortas
        </Link>
      )}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="titulo-pagina">Talhões</h1>
          <p className="mt-2 text-secundario">{horta?.nome ?? ""}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Dados da horta (RF027): todos os que veem esta página podem consultar;
            o texto indica se também podem editar */}
          <Link to={`/hortas/${idHorta}`} className="botao-secundario">
            {podeGerir ? "Ver e editar dados da horta" : "Ver dados da horta"}
          </Link>
          {papel === "ADM" && (
            <Link
              to={`/hortas/${idHorta}/candidaturas`}
              className="botao-secundario"
            >
              Avaliar candidaturas
            </Link>
          )}

          {papel === "ADM" && (
            <Link
              to={`/hortas/${idHorta}/reservas`}
              className="botao-secundario"
            >
              Reservas
            </Link>
          )}

          {papel === "ADM" && (
            <Link
              to={`/hortas/${idHorta}/participantes`}
              className="botao-secundario"
            >
              Participantes
            </Link>
          )}

          {papel === "ADM" && (
            <Link
              to={`/hortas/${idHorta}/zonas-recursos`}
              className="botao-secundario"
            >
              Zonas e recursos
            </Link>
          )}

          {podeGerir && (
            <Link
              to={`/hortas/${idHorta}/talhoes/novo`}
              className="botao-principal"
            >
              Registar novo talhão
            </Link>
          )}
        </div>
      </div>

      <AlertaSucesso>
        {location.state?.mensagem}
      </AlertaSucesso>

      <div className="mt-6 max-w-xs">
        <label
          htmlFor="filtro-estado-talhoes"
          className="mb-2 block text-sm"
        >
          Estado dos talhões
        </label>

        <select
          id="filtro-estado-talhoes"
          value={estado}
          onChange={(evento) => {
            setACarregar(true);
            setErro('');
            setEstado(evento.target.value);
          }}
          className={classesInput()}
        >
          {opcoesEstadoTalhao.map(({ valor, texto }) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </div>

      {aCarregar && (
        <p className="mt-6 text-secundario" role="status">
          A carregar os talhões...
        </p>
      )}

      <AlertaErro>{erro}</AlertaErro>

      {erro && (
        <button
          type="button"
          className="botao-secundario mt-4"
          onClick={() => {
            setACarregar(true);
            setErro('');
            setTentativa((valor) => valor + 1);
          }}
        >
          Tentar novamente
        </button>
      )}

      {!aCarregar && !erro && talhoes.length === 0 && (
        <section className="cartao mt-6">
          <p>Não existem talhões para o filtro selecionado.</p>
        </section>
      )}

      {!aCarregar && !erro && talhoes.length > 0 && (
        <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {talhoes.map((esteTalhao) => (
            <li key={esteTalhao.id}>
              <article className="cartao h-full">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="titulo-seccao">{esteTalhao.nome}</h2>
                  <EstadoTalhao estado={esteTalhao.estadoAtual} />
                </div>

                <p className="mt-6">
                  Área: {Number(esteTalhao.area).toLocaleString("pt-PT")} m²
                </p>

                <p className="mt-2 text-sm text-secundario">
                  Período mínimo de pousio: {esteTalhao.diasPousio} dias
                </p>

                <Link
                  to={`/hortas/${idHorta}/talhoes/${esteTalhao.id}`}
                  className="botao-secundario mt-6"
                >
                  Ver detalhes
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}
    </AppLayout>
  );
}

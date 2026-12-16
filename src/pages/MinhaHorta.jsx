import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";

import AppLayout from "../components/layouts/AppLayout.jsx";
import EstadoTalhao from "../components/gestaoTalhao/EstadoTalhao.jsx";
import {
  AlertaErro,
  AlertaSucesso,
  classesInput,
} from "../components/gerais/CamposFormulario.jsx";
import CabecalhoPagina from "../components/gerais/CabecalhoPagina.jsx";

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

export default function MinhaHorta() {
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

  // Mantém dados, carregamento, erro e repetição em estados separados.
  // Cada execução só atualiza a página enquanto corresponder
  // à consulta atual da horta e dos filtros.
  useEffect(() => {
    let aceitaResultado = true;

    const carregar = async () => {
      setACarregar(true);
      setErro('');
      setHorta(null);
      setTalhoes([]);

      try {
        // O resumo da horta e a listagem filtrada são independentes.
        // Carregam em paralelo e só são apresentados depois de
        // confirmar o sucesso e o formato das duas respostas.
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
      // Ignora respostas antigas após mudar a consulta ou sair da página.
      aceitaResultado = false;
    };
  }, [idHorta, estado, tentativa, terminarSessao]);

  return (
    <AppLayout caminhoAtual="A minha horta">
      {papel === "ADM" && (
        <Link
          to="/hortas"
          className="font-semibold text-principal hover:underline"
        >
          ← Hortas
        </Link>
      )}

      <CabecalhoPagina
        titulo="A minha horta"
        etiqueta={horta?.nome}
        descricao="Consulte os dados da horta e acompanhe os seus talhões."
        imagem={horta?.fotoUrl || '/horta-padrao.svg'}
        imagemAlt={horta ? `Horta ${horta.nome}` : ''}
        acoes={
          horta && (
            <>
              <Link
                to={`/hortas/${idHorta}`}
                className="botao-secundario"
              >
                Ver detalhes da horta
              </Link>

              {podeGerir && (
                <Link
                  to={`/hortas/${idHorta}?editar=1`}
                  className="botao-principal"
                >
                  Editar dados da horta
                </Link>
              )}
            </>
          )
        }
      >
        {horta && (
          <dl className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-apoio text-secundario">Morada</dt>
              <dd className="mt-1 text-sm">
                {horta.moradaLn1}
                {horta.moradaLn2 && `, ${horta.moradaLn2}`}
                {' · '}{horta.codPostal}
                {horta.codigoPostal?.localidade &&
                  ` ${horta.codigoPostal.localidade}`}
              </dd>
            </div>

            <div>
              <dt className="text-apoio text-secundario">Área total</dt>
              <dd className="mt-1 text-sm">
                {horta.areaTotal == null
                  ? 'Não indicada'
                  : `${Number(horta.areaTotal).toLocaleString('pt-PT')} m²`}
              </dd>
            </div>

            <div>
              <dt className="text-apoio text-secundario">
                Horário de funcionamento
              </dt>
              <dd className="mt-1 whitespace-pre-line text-sm">
                {horta.horarioFuncionamento || 'Não indicado'}
              </dd>
            </div>
          </dl>
        )}
      </CabecalhoPagina>

      {papel === 'ADM' && (
        <nav
          aria-label="Gestão da horta"
          className="mt-6 flex flex-wrap gap-3"
        >
          <Link
            to={`/hortas/${idHorta}/candidaturas`}
            className="botao-secundario"
          >
            Avaliar candidaturas
          </Link>
          <Link
            to={`/hortas/${idHorta}/reservas`}
            className="botao-secundario"
          >
            Reservas
          </Link>
          <Link
            to={`/hortas/${idHorta}/participantes`}
            className="botao-secundario"
          >
            Participantes
          </Link>
          <Link
            to={`/hortas/${idHorta}/zonas-recursos`}
            className="botao-secundario"
          >
            Zonas e recursos
          </Link>
        </nav>
      )}

      <AlertaSucesso>
        {location.state?.mensagem}
      </AlertaSucesso>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="titulo-seccao">Talhões</h2>

        {podeGerir && (
          <Link
            to={`/hortas/${idHorta}/talhoes/novo`}
            className="botao-principal"
          >
            Registar novo talhão
          </Link>
        )}
      </div>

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
                  <h3 className="titulo-seccao">{esteTalhao.nome}</h3>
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

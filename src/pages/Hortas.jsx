import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { listarHortas } from '../services/horta.service.js';
import { classesInput, AlertaErro } from '../components/gerais/CamposFormulario.jsx';
import { IconeMais, IconeMapaPin, IconePesquisa } from '../components/gerais/Icones.jsx';

// 2500 → "2 500 m²"
const formatarArea = (area) => (area == null ? null : `${area.toLocaleString('pt-PT')} m²`);

export default function Hortas() {
  const { utilizador, terminarSessao } = useAuth();

  const [pesquisa, setPesquisa] = useState('');
  const [hortas, setHortas] = useState([]);
  const [podeCriar, setPodeCriar] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');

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
          setErro('');
        } else if (status === 401) {
          terminarSessao();
        } else {
          setErro(corpo.mensagem ?? 'Não foi possível carregar as hortas.');
        }
      } catch {
        if (ativo) setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
      } finally {
        if (ativo) setACarregar(false);
      }
    }, atraso);

    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [pesquisa, terminarSessao]);

  return (
    <AppLayout caminhoAtual="Hortas" utilizador={utilizador} aoSair={terminarSessao}>
      {/* Título + botão "Registar horta" (só para quem tem a permissão horta:criar) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina sm:text-3xl">Hortas</h1>
          <p className="mt-2 text-sm text-secundario sm:text-base">
            {podeCriar
              ? 'Consulte, registe e configure as hortas comunitárias da plataforma.'
              : 'Consulte e atualize as hortas que gere.'}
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
                  ? 'Ainda não há hortas registadas.'
                  : 'Não tem hortas associadas.'}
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
                {/* O cartão inteiro é uma ligação para o detalhe */}
                <Link
                  to={`/hortas/${horta.id}`}
                  className="cartao flex h-full flex-col transition-colors hover:border-principal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-cartao bg-suave text-principal">
                      <IconeMapaPin />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-semibold leading-snug">{horta.nome}</h2>
                      <p className="mt-1 text-apoio text-secundario">
                        {horta.moradaLn1}, {horta.codPostal}
                        {horta.codigoPostal?.localidade ? ` ${horta.codigoPostal.localidade}` : ''}
                      </p>
                    </div>
                  </div>
                  {formatarArea(horta.areaTotal) && (
                    <p className="mt-4 text-apoio text-secundario">Área: {formatarArea(horta.areaTotal)}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppLayout>
  );
}

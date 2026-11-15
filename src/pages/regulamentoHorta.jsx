import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { classesInput, AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePapeis } from '../context/PapelContext.jsx';
import { formatarData } from '../components/candidaturas/formatosCandidatura.js';
import {
  listarVersoesRegulamento,
  obterVersaoRegulamento,
  publicarVersaoRegulamento,
} from '../services/regulamento.service.js';

const MINIMO = 50;
const MAXIMO = 20000;

// "1 candidatura" / "3 candidaturas" / "nenhuma candidatura"
const textoAceitacoes = (n) =>
  n === 0 ? 'Ainda não foi aceite em nenhuma candidatura' : `Aceite em ${n} candidatura${n === 1 ? '' : 's'}`;

export default function RegulamentoHorta() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();
  const { perfilAtual } = usePapeis();

  // Decide só o que se mostra; quem decide se pode publicar é o back-end
  const papel = perfilAtual?.papel?.abreviacao;
  const podeGerir = papel === 'ADM' || (papel === 'GES' && Number(perfilAtual?.horta?.id) === Number(idHorta));

  const [dados, setDados] = useState(null); // { horta, emVigor, versoes }
  const [erroCarregar, setErroCarregar] = useState('');
  const [tentativa, setTentativa] = useState(0);

  // ---- Editor ----
  const [aEditar, setAEditar] = useState(false);
  const [texto, setTexto] = useState('');
  const [erroTexto, setErroTexto] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [aPublicar, setAPublicar] = useState(false);

  // ---- Histórico: o conteúdo das versões antigas, carregado só quando se abre ----
  const [conteudos, setConteudos] = useState({}); // { idRegulamento: 'texto' }

  // ---- Carregar as versões ----
  useEffect(() => {
    let ativo = true;

    listarVersoesRegulamento(idHorta)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) {
          setDados(corpo.dados);
          setErroCarregar('');
        } else if (status === 401) {
          terminarSessao();
        } else {
          setErroCarregar(
            status === 403
              ? 'Não tem permissão para gerir as regras desta horta.'
              : corpo.mensagem ?? 'Não foi possível carregar as regras.',
          );
        }
      })
      .catch(() => ativo && setErroCarregar('Não foi possível ligar ao servidor. Verifique a sua ligação.'));

    return () => {
      ativo = false;
    };
  }, [idHorta, tentativa, terminarSessao]);

  const emVigor = dados?.emVigor ?? null;
  const proximaVersao = (emVigor?.versao ?? 0) + 1;
  const textoIgual = emVigor && texto.trim() === emVigor.conteudo.trim();
  const textoValido = texto.trim().length >= MINIMO && !textoIgual;

  // ---- Abrir o editor: começa com o texto da versão em vigor ----
  const comecarEdicao = () => {
    setTexto(emVigor?.conteudo ?? '');
    setErroTexto('');
    setErroGeral('');
    setMensagem('');
    setAEditar(true);
  };

  // ---- Publicar ----
  const publicar = async (e) => {
    e.preventDefault();
    setErroTexto('');
    setErroGeral('');
    setAPublicar(true);

    try {
      const { ok, status, corpo } = await publicarVersaoRegulamento(idHorta, texto);

      if (ok) {
        setMensagem(corpo.mensagem);
        setAEditar(false);
        setConteudos({});
        setTentativa((n) => n + 1); // recarrega a versão em vigor e o histórico
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (status === 401) return terminarSessao();
      if (status === 400 && corpo.erros?.conteudo) {
        setErroTexto(corpo.erros.conteudo[0]);
        return;
      }
      setErroGeral(corpo.mensagem ?? 'Não foi possível publicar a versão. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAPublicar(false);
    }
  };

  // ---- Histórico: carrega o conteúdo de uma versão quando o <details> é aberto ----
  const aoAbrirVersao = async (evento, idRegulamento) => {
    if (!evento.currentTarget.open || conteudos[idRegulamento] !== undefined) return;

    setConteudos((c) => ({ ...c, [idRegulamento]: null })); // null = a carregar
    const { ok, corpo } = await obterVersaoRegulamento(idHorta, idRegulamento);
    setConteudos((c) => ({
      ...c,
      [idRegulamento]: ok ? corpo.dados.regulamento.conteudo : 'Não foi possível carregar esta versão.',
    }));
  };

  /* ------------------------------------------------------------------ */

  return (
    <AppLayout caminhoAtual="Regras da horta">
      <Link to={`/hortas/${idHorta}`} className="inline-flex py-1 text-sm font-semibold text-principal hover:underline">
        ← Dados da horta
      </Link>

      <h1 className="titulo-pagina mt-4 sm:text-3xl">Regras da horta</h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        {dados?.horta?.nome ? `${dados.horta.nome} · ` : ''}As regras que os candidatos leem e aceitam ao submeter uma
        candidatura.
      </p>

      <AlertaSucesso>{mensagem}</AlertaSucesso>
      <AlertaErro>{erroCarregar}</AlertaErro>

      {!dados && !erroCarregar && <p className="mt-6 text-sm text-secundario">A carregar…</p>}

      {dados && (
        <>
          {/* ============ Editor (publicar uma versão nova) ============ */}
          {aEditar ? (
            <form onSubmit={publicar} noValidate className="cartao mt-6" aria-labelledby="titulo-editor">
              <h2 id="titulo-editor" className="titulo-seccao">
                {emVigor ? `Nova versão (versão ${proximaVersao})` : 'Primeira versão das regras'}
              </h2>
              {emVigor && (
                <p className="mt-1 text-sm text-secundario">
                  Começa com o texto da versão {emVigor.versao}. Altere o que for preciso.
                </p>
              )}

              <AlertaErro>{erroGeral}</AlertaErro>

              <label htmlFor="conteudo" className="mt-5 mb-1.5 block text-sm">
                Texto das regras *
              </label>
              <textarea
                id="conteudo"
                rows={14}
                autoFocus
                maxLength={MAXIMO}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  if (erroTexto) setErroTexto('');
                }}
                className={`${classesInput(erroTexto)} resize-y leading-relaxed`}
                aria-describedby="ajuda-conteudo"
                aria-invalid={Boolean(erroTexto)}
              />
              <div className="mt-1 flex justify-between gap-3 text-apoio">
                <span id="ajuda-conteudo" className={erroTexto ? 'text-erro' : 'text-secundario'}>
                  {erroTexto ||
                    (textoIgual
                      ? 'O texto ainda é igual ao da versão em vigor.'
                      : `Pelo menos ${MINIMO} caracteres. As quebras de linha são mantidas.`)}
                </span>
                <span className="shrink-0 text-secundario">
                  {texto.length}/{MAXIMO}
                </span>
              </div>

              {/* O que acontece ao publicar */}
              <div className="mt-5 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm">
                <p className="font-semibold">Ao publicar, a versão {proximaVersao} passa a estar em vigor</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>As novas candidaturas passam a aceitar esta versão.</li>
                  <li>
                    Quem estiver a preencher uma candidatura terá de ler e aceitar a versão nova antes de submeter.
                  </li>
                  <li>
                    As versões anteriores não mudam: as candidaturas já submetidas continuam ligadas à versão que foi
                    aceite.
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button type="submit" disabled={aPublicar || !textoValido} className="botao-principal">
                  {aPublicar ? 'A publicar…' : `Publicar versão ${proximaVersao}`}
                </button>
                <button type="button" onClick={() => setAEditar(false)} disabled={aPublicar} className="botao-secundario">
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            /* ============ Versão em vigor ============ */
            <section className="cartao mt-6" aria-labelledby="titulo-vigor">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="titulo-vigor" className="titulo-seccao">
                    Versão em vigor
                  </h2>
                  {emVigor && (
                    <p className="mt-1 text-sm text-secundario">
                      Versão {emVigor.versao}, publicada em {formatarData(emVigor.publicadoEm)}
                    </p>
                  )}
                </div>
                {podeGerir && emVigor && (
                  <button type="button" onClick={comecarEdicao} className="botao-secundario">
                    Publicar nova versão
                  </button>
                )}
              </div>

              {emVigor ? (
                // whitespace-pre-line: respeita os parágrafos do texto
                <div className="mt-5 whitespace-pre-line rounded-cartao bg-fundo p-4 text-sm leading-relaxed sm:p-5">
                  {emVigor.conteudo}
                </div>
              ) : (
                <div className="mt-5">
                  <p className="text-sm">Esta horta ainda não tem regras publicadas.</p>
                  <p className="mt-1 text-apoio text-secundario">
                    Sem regras, a horta não aceita candidaturas: os candidatos têm de as ler e aceitar (RF013).
                  </p>
                  {podeGerir && (
                    <button type="button" onClick={comecarEdicao} className="botao-principal mt-4">
                      Publicar a primeira versão
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ============ Histórico ============ */}
          {dados.versoes.length > 0 && (
            <section className="cartao mt-6" aria-labelledby="titulo-historico">
              <h2 id="titulo-historico" className="titulo-seccao">
                Histórico de versões
              </h2>
              <p className="mt-1 text-sm text-secundario">
                As versões publicadas não se alteram, para que cada candidatura mantenha as regras que foram aceites.
              </p>

              <ul className="mt-5 divide-y divide-contorno rounded-cartao border border-contorno">
                {dados.versoes.map((v, indice) => (
                  <li key={v.id}>
                    {/* <details>: abre e fecha sem JavaScript; o conteúdo é pedido só ao abrir */}
                    <details onToggle={(e) => aoAbrirVersao(e, v.id)} className="group">
                      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-4 hover:bg-fundo">
                        <span>
                          <span className="text-sm font-semibold">Versão {v.versao}</span>
                          {indice === 0 && (
                            <span className="ml-2 rounded-full bg-sucesso-fundo px-2.5 py-0.5 text-apoio text-sucesso">
                              Em vigor
                            </span>
                          )}
                          <span className="mt-0.5 block text-apoio text-secundario">
                            Publicada em {formatarData(v.publicadoEm)} · {textoAceitacoes(v.aceitacoes)}
                          </span>
                        </span>
                        <span aria-hidden="true" className="text-secundario transition-transform group-open:rotate-180">
                          ▾
                        </span>
                      </summary>

                      <div className="border-t border-contorno px-4 py-4 whitespace-pre-line text-sm leading-relaxed">
                        {conteudos[v.id] === undefined || conteudos[v.id] === null
                          ? 'A carregar…'
                          : conteudos[v.id]}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </AppLayout>
  );
}

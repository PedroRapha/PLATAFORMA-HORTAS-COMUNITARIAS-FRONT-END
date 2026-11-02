// Usa o <dialog> nativo do HTML. Com o showModal(), o browser trata sozinho de:
//   - pôr a janela por cima de tudo, com o fundo escurecido (::backdrop);
//   - fechar com a tecla Esc;
//   - não deixar o Tab sair da janela (importante para quem usa teclado).
import { useEffect, useRef, useState } from 'react';
import { pesquisarUtilizadores, definirGestor } from '../../services/horta.service.js';
import { classesInput, AlertaErro } from '../gerais/CamposFormulario.jsx';
import { IconeFechar, IconePesquisa } from '../gerais/Icones.jsx';

export default function ModalDefinirGestor({ aberto, idHorta, gestorAtual, aoFechar, aoDefinir, aoSessaoExpirada }) {
  const dialogo = useRef(null); // referência ao elemento <dialog>

  const [pesquisa, setPesquisa] = useState('');
  const [resultados, setResultados] = useState([]);
  const [aPesquisar, setAPesquisar] = useState(false);
  const [erro, setErro] = useState('');
  const [aDefinirId, setADefinirId] = useState(null); // id do utilizador a ser definido (desativa o botão)

  // ---- Abrir e fechar o <dialog> quando a prop "aberto" muda ----
  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;

    if (aberto && !elemento.open) {
      // Começa sempre "limpo"
      setPesquisa('');
      setResultados([]);
      setErro('');
      elemento.showModal();
    } else if (!aberto && elemento.open) {
      elemento.close();
    }
  }, [aberto]);

  // ---- Pesquisa com "debounce" ----
  // Em vez de um pedido por cada letra, espera 300 ms depois de a pessoa parar de escrever.
  useEffect(() => {
    const texto = pesquisa.trim();

    if (texto.length < 2) {
      setResultados([]);
      setAPesquisar(false);
      return;
    }

    let ativo = true; // ignora respostas antigas, se a pessoa entretanto escreveu mais
    setAPesquisar(true);

    const temporizador = setTimeout(async () => {
      try {
        const { ok, status, corpo } = await pesquisarUtilizadores(texto);
        if (!ativo) return;

        if (ok) {
          setResultados(corpo.dados.utilizadores);
          setErro('');
        } else if (status === 401) {
          aoSessaoExpirada();
        } else {
          setErro(corpo.mensagem ?? 'Não foi possível pesquisar. Tente novamente.');
        }
      } catch {
        if (ativo) setErro('Não foi possível ligar ao servidor.');
      } finally {
        if (ativo) setAPesquisar(false);
      }
    }, 300);

    // Se a pesquisa mudar antes dos 300 ms, cancela o temporizador anterior
    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [pesquisa, aoSessaoExpirada]);

  // ---- Escolher um utilizador ----
  const escolher = async (utilizador) => {
    setErro('');
    setADefinirId(utilizador.id);

    try {
      const { ok, status, corpo } = await definirGestor(idHorta, utilizador.id);

      if (ok) {
        aoDefinir(corpo.dados.gestor, corpo.mensagem); // a página atualiza a secção do Gestor
        return;
      }
      if (status === 401) {
        aoSessaoExpirada();
        return;
      }
      // 400 (conta suspensa), 404, 409 (já é o Gestor / conflito)...
      setErro(corpo.mensagem ?? 'Não foi possível definir o Gestor.');
    } catch {
      setErro('Não foi possível ligar ao servidor.');
    } finally {
      setADefinirId(null);
    }
  };

  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar} // corre quando se fecha com Esc (o React fica a saber)
      aria-labelledby="titulo-modal-gestor"
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-cartao border border-contorno bg-superficie p-0 text-texto backdrop:bg-sobreposicao/40"
    >
      <div className="flex max-h-[85vh] flex-col">
        {/* Cabeçalho da janela */}
        <div className="flex items-start justify-between gap-4 border-b border-contorno px-5 py-4">
          <div>
            <h2 id="titulo-modal-gestor" className="titulo-seccao">
              {gestorAtual ? 'Substituir Gestor' : 'Definir Gestor'}
            </h2>
            <p className="mt-1 text-apoio text-secundario">
              Pesquise uma pessoa com conta na plataforma, por nome ou email.
            </p>
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-controle p-2 text-secundario hover:bg-suave"
            aria-label="Fechar"
          >
            <IconeFechar />
          </button>
        </div>

        {/* Campo de pesquisa */}
        <div className="px-5 pt-4">
          <label htmlFor="pesquisa-utilizador" className="sr-only">
            Pesquisar utilizador
          </label>
          <div className="relative">
            <IconePesquisa className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secundario" />
            <input
              id="pesquisa-utilizador"
              type="search"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Ex.: Pedro ou pedro@gmail.com"
              autoComplete="off"
              autoFocus
              className={`${classesInput()} pl-10`}
            />
          </div>
          <AlertaErro>{erro}</AlertaErro>
        </div>

        {/* Resultados (com scroll próprio se forem muitos) */}
        <div className="mt-4 flex-1 overflow-y-auto px-5 pb-5" aria-live="polite">
          {pesquisa.trim().length < 2 ? (
            <p className="text-sm text-secundario">Escreva pelo menos 2 caracteres.</p>
          ) : aPesquisar ? (
            <p className="text-sm text-secundario">A pesquisar…</p>
          ) : resultados.length === 0 ? (
            <p className="text-sm text-secundario">Nenhum utilizador encontrado.</p>
          ) : (
            <ul className="divide-y divide-contorno rounded-cartao border border-contorno">
              {resultados.map((u) => {
                const eAtual = gestorAtual?.utilizador.id === u.id;
                const suspensa = u.estado !== 'ATIVO';
                const indisponivel = eAtual || suspensa;

                return (
                  <li key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{u.nomeCompleto}</p>
                      <p className="truncate text-apoio text-secundario">{u.email}</p>

                      {/* As hortas que já gere (o caso de uso pede para as assinalar) */}
                      {u.hortasGeridas.length > 0 && (
                        <p className="mt-1 text-apoio text-secundario">
                          Já gere: {u.hortasGeridas.map((h) => h.nome).join(', ')}
                        </p>
                      )}
                      {suspensa && <p className="mt-1 text-apoio text-erro">Conta suspensa</p>}
                    </div>

                    <button
                      type="button"
                      onClick={() => escolher(u)}
                      disabled={indisponivel || aDefinirId !== null}
                      className="botao-secundario shrink-0"
                    >
                      {eAtual ? 'Gestor atual' : aDefinirId === u.id ? 'A definir…' : 'Escolher'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}

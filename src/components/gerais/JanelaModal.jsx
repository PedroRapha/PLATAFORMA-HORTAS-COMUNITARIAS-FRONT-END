// src/components/gerais/JanelaModal.jsx
// A janela (modal) usada nos formulários e confirmações desta secção (e posteriormente reaproveitada para outras também).
// Usa o <dialog> nativo: fecha com Esc, prende o Tab lá dentro e devolve o foco ao fechar.
//
// Já traz a correção do modal das colaborações: nunca passa da altura do ecrã;
// o meio desliza e os botões (rodape) ficam sempre visíveis em baixo.
//
// Props:
//   aberto, aoFechar         → controla a janela
//   titulo, descricao?       → o cabeçalho
//   Icone?, tom?             → o ícone do cabeçalho ("principal" | "erro" | "aviso")
//   children                 → o formulário, que acaba num <RodapeModal> com os botões
//   bloqueado?               → enquanto envia: o Esc e o ✕ não fecham
import { useEffect, useId, useRef } from 'react';
import { IconeFechar } from './Icones.jsx';

const TONS = {
  principal: 'bg-suave text-principal',
  erro: 'bg-erro-fundo text-erro',
  aviso: 'bg-aviso-fundo text-aviso',
};

export default function JanelaModal({
  aberto,
  aoFechar,
  titulo,
  descricao,
  Icone,
  tom = 'principal',
  bloqueado = false,
  largura = 'max-w-lg',
  children,
}) {
  const dialogo = useRef(null);
  const id = useId();

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (aberto && !elemento.open) elemento.showModal();
    if (!aberto && elemento.open) elemento.close();
  }, [aberto]);

  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      onCancel={(e) => bloqueado && e.preventDefault()}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={descricao ? `${id}-descricao` : undefined}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${largura} overflow-hidden rounded-cartao border border-contorno bg-superficie p-0 text-texto shadow-xl backdrop:bg-sobreposicao/50 backdrop:backdrop-blur-[2px]`}
    >
      {/* Só desenha o conteúdo quando está aberto: ao abrir outra vez, o formulário começa limpo */}
      {aberto && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <div className="flex shrink-0 items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
            {Icone && (
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONS[tom]}`}>
                <Icone />
              </span>
            )}
            <div className="min-w-0 flex-1 pt-0.5">
              <h2 id={`${id}-titulo`} className="titulo-seccao">
                {titulo}
              </h2>
              {descricao && (
                <p id={`${id}-descricao`} className="mt-1 text-sm text-secundario">
                  {descricao}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={aoFechar}
              disabled={bloqueado}
              aria-label="Fechar"
              className="-mr-2 -mt-1 rounded-controle p-2 text-secundario hover:bg-suave hover:text-texto disabled:opacity-50"
            >
              <IconeFechar />
            </button>
          </div>

          {/* O meio desliza; o RodapeModal do formulário fica colado ao fundo */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 sm:px-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}

// O rodapé com os botões de um FORMULÁRIO que vive dentro da janela.
// "sticky" mantém-no colado ao fundo enquanto o conteúdo desliza: os botões nunca ficam
// escondidos, mesmo num ecrã baixo. (As margens negativas encostam-no às bordas laterais da janela.)
export function RodapeModal({ children }) {
  return (
    <div className="sticky bottom-0 -mx-5 mt-6 flex flex-col-reverse gap-2 border-t border-contorno bg-fundo px-5 py-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
      {children}
    </div>
  );
}

// Um botão "a enviar…" com a rodinha; serve para os botões principais dos modais
export function BotaoEnviar({ aEnviar, texto, textoAEnviar, perigo = false, ...props }) {
  return (
    <button
      type="submit"
      disabled={aEnviar}
      className={
        perigo
          ? 'inline-flex min-h-11 items-center justify-center gap-2 rounded-controle bg-erro px-5 text-sm font-semibold text-sobre-principal transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-erro/30 disabled:cursor-wait disabled:opacity-60'
          : 'botao-principal inline-flex items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-60'
      }
      {...props}
    >
      {aEnviar && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {aEnviar ? textoAEnviar : texto}
    </button>
  );
}

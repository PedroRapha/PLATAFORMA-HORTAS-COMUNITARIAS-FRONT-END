// src/components/participantes/ModalTerminarColaboracao.jsx
// Confirmação para terminar uma colaboração (RF021).
// Usa o <dialog> nativo: fecha com Esc e não deixa o Tab sair da janela.
//
// Mostra ANTES de confirmar o que vai acontecer, porque é uma ação com consequências
// para outra pessoa (perde o acesso à horta).
//
// aoConfirmar(motivo) é uma função async que devolve:
//   - null → correu bem (a página fecha o modal e mostra a mensagem de sucesso);
//   - um texto → o erro a mostrar aqui dentro.
import { useEffect, useRef, useState } from 'react';
import { IconeAviso, IconeVerificado } from '../gerais/Icones.jsx';
import { iniciais } from './formatosParticipantes.js';

const LIMITE_MOTIVO = 500;

export default function ModalTerminarColaboracao({ participante, aoFechar, aoConfirmar }) {
  const dialogo = useRef(null);
  const [motivo, setMotivo] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState('');

  const aberto = Boolean(participante);

  // Abre/fecha o <dialog> conforme houver participante; ao abrir, começa limpo
  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (aberto && !elemento.open) {
      setMotivo('');
      setErro('');
      elemento.showModal();
    } else if (!aberto && elemento.open) {
      elemento.close();
    }
  }, [aberto]);

  const submeter = async (evento) => {
    evento.preventDefault();
    setAEnviar(true);
    setErro('');
    try {
      const mensagemErro = await aoConfirmar(motivo.trim());
      if (mensagemErro) setErro(mensagemErro);
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const nome = participante?.pessoa.nomeCompleto ?? '';
  const primeiroNome = nome.split(' ')[0];

  const consequencias = [
    `${primeiroNome} deixa de ter acesso a esta horta como Colaborador.`,
    'Recebe uma notificação na plataforma e um email.',
    'A colaboração fica no histórico, no estado «Terminados».',
    'Pode voltar a candidatar-se a colaborar mais tarde.',
  ];

  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      // Enquanto o pedido está a ser enviado, o Esc não fecha a janela
      onCancel={(e) => aEnviar && e.preventDefault()}
      aria-labelledby="titulo-terminar"
      aria-describedby="descricao-terminar"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-cartao border border-contorno bg-superficie p-0 text-texto shadow-xl backdrop:bg-sobreposicao/50 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={submeter} className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-6 sm:px-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-erro-fundo text-erro">
            <IconeAviso className="h-6 w-6" />
          </span>
          <h2 id="titulo-terminar" className="titulo-seccao mt-4">
            Terminar colaboração
          </h2>

          {/* Quem vai ser afetado, bem visível */}
          <div className="mt-4 flex items-center gap-3 rounded-controle border border-contorno bg-fundo p-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sucesso-fundo text-sm font-semibold text-sucesso"
            >
              {iniciais(nome)}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{nome}</span>
              <span className="block truncate text-apoio text-secundario">{participante?.pessoa.email}</span>
            </span>
          </div>

          <div id="descricao-terminar" className="mt-5">
            <p className="text-sm font-semibold">Ao terminar:</p>
            <ul className="mt-2 space-y-2 text-sm text-secundario">
              {consequencias.map((texto) => (
                <li key={texto} className="flex gap-2">
                  <IconeVerificado className="mt-0.5 h-4 w-4 shrink-0 text-principal" />
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="motivo-termino" className="text-sm font-semibold">
                Motivo <span className="font-normal text-secundario">(opcional)</span>
              </label>
              <span
                className={`text-apoio tabular-nums ${motivo.length > LIMITE_MOTIVO * 0.9 ? 'text-aviso' : 'text-secundario'}`}
                aria-live="polite"
              >
                {motivo.length}/{LIMITE_MOTIVO}
              </span>
            </div>
            <textarea
              id="motivo-termino"
              rows={3}
              maxLength={LIMITE_MOTIVO}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              aria-describedby="ajuda-motivo"
              placeholder="Ex.: deixou de comparecer às tarefas combinadas."
              className="mt-1.5 w-full resize-y rounded-controle border border-contorno bg-superficie px-3 py-2.5 text-sm placeholder:text-secundario/70 focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            />
            <p id="ajuda-motivo" className="mt-1 text-apoio text-secundario">
              Se o indicar, o motivo é enviado ao Colaborador.
            </p>
          </div>

          {erro && (
            <p role="alert" className="mt-4 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
              {erro}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-contorno bg-fundo px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button type="button" onClick={aoFechar} disabled={aEnviar} className="botao-secundario">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={aEnviar}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-controle bg-erro px-5 text-sm font-semibold text-superficie transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-erro/30 disabled:cursor-wait disabled:opacity-60"
          >
            {aEnviar && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-superficie/40 border-t-superficie"
              />
            )}
            {aEnviar ? 'A terminar…' : 'Terminar colaboração'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

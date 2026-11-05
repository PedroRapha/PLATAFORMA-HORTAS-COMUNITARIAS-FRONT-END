// src/components/candidaturas/ModalRegras.jsx
// Janela com as regras de participação da horta (passo 6 do UC.01 / RF013).
// Usa o <dialog> nativo: fecha com Esc e não deixa o Tab sair da janela.
import { useEffect, useRef } from 'react';
import { IconeFechar } from '../gerais/Icones.jsx';
import { formatarData } from './formatosCandidatura.js';

export default function ModalRegras({ aberto, regulamento, nomeHorta, aoFechar, aoAceitar }) {
  const dialogo = useRef(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (aberto && !elemento.open) elemento.showModal();
    else if (!aberto && elemento.open) elemento.close();
  }, [aberto]);

  return (
    <dialog
      ref={dialogo}
      onClose={aoFechar}
      aria-labelledby="titulo-regras"
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-cartao border border-contorno bg-superficie p-0 text-texto backdrop:bg-sobreposicao/40"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-contorno px-5 py-4">
          <div>
            <h2 id="titulo-regras" className="titulo-seccao">
              Regras de participação
            </h2>
            {regulamento && (
              <p className="mt-1 text-apoio text-secundario">
                {nomeHorta} · versão {regulamento.versao}, de {formatarData(regulamento.publicadoEm)}
              </p>
            )}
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

        {/* whitespace-pre-line: respeita os parágrafos e as quebras de linha do texto */}
        <div className="flex-1 overflow-y-auto whitespace-pre-line px-5 py-4 text-sm leading-relaxed">
          {regulamento?.conteudo}
        </div>

        <div className="flex flex-col gap-3 border-t border-contorno px-5 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={aoFechar} className="botao-secundario order-2 sm:order-1">
            Fechar
          </button>
          <button type="button" onClick={aoAceitar} className="botao-principal order-1 sm:order-2">
            Li e aceito as regras
          </button>
        </div>
      </div>
    </dialog>
  );
}

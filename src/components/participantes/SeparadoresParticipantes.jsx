// Separadores acessíveis (padrão "tabs" do WAI-ARIA):
//   - o leitor de ecrã anuncia "separador, 1 de 3, selecionado";
//   - com o teclado: ← e → mudam de separador, Home e End vão ao primeiro e ao último.
import { useRef } from 'react';

// separadores: [{ valor, texto, Icone, total }]
export default function SeparadoresParticipantes({ separadores, atual, aoMudar, idPainel }) {
  const botoes = useRef([]);

  const aoTeclar = (evento, indice) => {
    const ultimo = separadores.length - 1;
    const destino = {
      ArrowRight: indice === ultimo ? 0 : indice + 1,
      ArrowLeft: indice === 0 ? ultimo : indice - 1,
      Home: 0,
      End: ultimo,
    }[evento.key];

    if (destino === undefined) return;
    evento.preventDefault();
    aoMudar(separadores[destino].valor);
    botoes.current[destino]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Tipo de participante"
      className="-mx-1 flex gap-1 overflow-x-auto border-b border-contorno px-1"
    >
      {separadores.map(({ valor, texto, Icone, total }, indice) => {
        const selecionado = valor === atual;
        return (
          <button
            key={valor}
            ref={(el) => (botoes.current[indice] = el)}
            type="button"
            role="tab"
            id={`separador-${valor}`}
            aria-selected={selecionado}
            aria-controls={idPainel}
            // Só o separador selecionado entra no Tab; os outros alcançam-se com as setas
            tabIndex={selecionado ? 0 : -1}
            onClick={() => aoMudar(valor)}
            onKeyDown={(e) => aoTeclar(e, indice)}
            className={`-mb-px flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-principal sm:px-4 ${
              selecionado
                ? 'border-principal font-semibold text-principal'
                : 'border-transparent text-secundario hover:border-contorno hover:text-texto'
            }`}
          >
            <Icone className="h-[18px] w-[18px]" />
            <span className="whitespace-nowrap">{texto}</span>
            <span
              className={`min-w-6 rounded-full px-2 py-0.5 text-center text-apoio font-semibold tabular-nums transition-colors ${
                selecionado ? 'bg-principal text-superficie' : 'bg-suave text-secundario'
              }`}
            >
              {total ?? '–'}
            </span>
          </button>
        );
      })}
    </div>
  );
}

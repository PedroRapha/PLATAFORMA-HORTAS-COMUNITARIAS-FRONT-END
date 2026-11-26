// src/components/reservas/PassosReserva.jsx
// A barra dos 4 passos (como no mockup): Período · Selecionar · Rever · Confirmar.
// Os passos já feitos levam um visto e podem ser clicados para voltar atrás.
import { IconeVisto } from './IconesReservas.jsx';

export const PASSOS = ['Período', 'Selecionar', 'Rever', 'Confirmar'];

// atual: 0 a 3 · aoIrPara(indice): só para passos já feitos (e nunca depois de confirmar)
export default function PassosReserva({ atual, aoIrPara, bloqueado = false }) {
  return (
    <div>
      <ol className="grid grid-cols-4 gap-2" aria-label="Passos da reserva">
      {PASSOS.map((nome, i) => {
        const feito = i < atual;
        const corrente = i === atual;
        const podeVoltar = feito && !bloqueado;

        const conteudo = (
          <>
            {/* Barra de progresso por cima de cada passo */}
            <span aria-hidden="true" className={`block h-1 rounded-full transition-colors ${feito || corrente ? 'bg-principal' : 'bg-contorno'}`} />
            <span className="mt-2 flex items-center gap-1.5 text-sm">
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-apoio font-semibold ${
                  feito ? 'bg-principal text-sobre-principal' : corrente ? 'border-2 border-principal text-principal' : 'border border-contorno text-secundario'
                }`}
              >
                {feito ? <IconeVisto className="h-3 w-3" /> : i + 1}
              </span>
              {/* No telemóvel os nomes não cabem: ficam só para o leitor de ecrã (sr-only) e aparece a frase por baixo */}
              <span className={`sr-only sm:not-sr-only ${corrente ? 'font-semibold text-texto' : 'text-secundario'}`}>{nome}</span>
            </span>
          </>
        );

        return (
          <li key={nome} aria-current={corrente ? 'step' : undefined}>
            {podeVoltar ? (
              <button type="button" onClick={() => aoIrPara(i)} className="w-full rounded-controle text-left hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal" aria-label={`Voltar ao passo ${i + 1}: ${nome}`}>
                {conteudo}
              </button>
            ) : (
              <div>{conteudo}</div>
            )}
          </li>
        );
      })}
    </ol>
    {/* Só no telemóvel: "Passo 2 de 4 · Selecionar" */}
    <p className="mt-2 text-sm sm:hidden" aria-hidden="true">
      <span className="text-secundario">Passo {atual + 1} de {PASSOS.length} · </span>
      <span className="font-semibold">{PASSOS[atual]}</span>
    </p>
    </div>
  );
}

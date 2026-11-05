// src/components/candidaturas/PassosCandidatura.jsx
// O indicador dos 3 passos da submissão: 1 Preencher · 2 Rever · 3 Confirmação.

const PASSOS = ['Preencher candidatura', 'Rever dados', 'Confirmação'];

export default function PassosCandidatura({ atual }) {
  return (
    <nav aria-label="Passos da candidatura" className="mt-6">
      {/* Telemóvel: só o passo atual, para não apertar o texto */}
      <p className="rounded-cartao bg-suave px-4 py-3 text-sm font-semibold text-principal sm:hidden">
        Passo {atual} de {PASSOS.length} · {PASSOS[atual - 1]}
      </p>

      {/* A partir de "sm": os três passos lado a lado */}
      <ol className="hidden grid-cols-3 rounded-cartao bg-suave sm:grid">
        {PASSOS.map((nome, indice) => {
          const numero = indice + 1;
          const eAtual = numero === atual;
          const feito = numero < atual;

          return (
            <li
              key={nome}
              aria-current={eAtual ? 'step' : undefined}
              className={`px-4 py-3 text-sm ${
                eAtual ? 'font-semibold text-principal' : feito ? 'text-texto' : 'text-secundario'
              }`}
            >
              {numero} · {nome}
              {feito && <span className="sr-only"> (concluído)</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

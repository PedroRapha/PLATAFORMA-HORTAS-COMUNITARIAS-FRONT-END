// src/components/ocorrencias/IconesOcorrencias.jsx
// Ícones das ocorrências (traço, 24×24, cor do texto), no mesmo estilo dos outros.

function Svg({ className = 'h-5 w-5', children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

// A ocorrência em geral: uma bandeira
export const IconeOcorrencia = (p) => (
  <Svg {...p}>
    <path d="M5 21V4M5 4.5h11.5l-2 4 2 4H5" />
  </Svg>
);

// Avaria de equipamento: uma chave inglesa
export const IconeAvaria = (p) => (
  <Svg {...p}>
    <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z" />
  </Svg>
);

// Fuga de água: uma gota
export const IconeAgua = (p) => (
  <Svg {...p}>
    <path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z" />
    <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
  </Svg>
);

// Vedação: uma cerca
export const IconeVedacao = (p) => (
  <Svg {...p}>
    <path d="M6 20V7l1.5-2.5L9 7v13M15 20V7l1.5-2.5L18 7v13M3.5 10.5h17M3.5 15.5h17" />
  </Svg>
);

// Praga ou doença: um inseto
export const IconePraga = (p) => (
  <Svg {...p}>
    <ellipse cx="12" cy="14" rx="4" ry="5.5" />
    <path d="M12 8.5V20M9.5 6.5 8 4.5M14.5 6.5 16 4.5M8 12H4.5M8 16H5M16 12h3.5M16 16h3" />
    <circle cx="12" cy="7" r="2" />
  </Svg>
);

// Outro: três pontos num círculo
export const IconeOutro = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.6" />
  </Svg>
);

export const IconeFotografia = (p) => (
  <Svg {...p}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.5" />
  </Svg>
);

export const IconeLocal = (p) => (
  <Svg {...p}>
    <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </Svg>
);

export const IconeAlerta = (p) => (
  <Svg {...p}>
    <path d="M12 4 2.8 19.5h18.4z" />
    <path d="M12 10v4.5M12 17h.01" />
  </Svg>
);

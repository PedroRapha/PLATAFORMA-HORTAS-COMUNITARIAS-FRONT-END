// src/components/reservas/IconesReservas.jsx
// Ícones das reservas (traço, 24×24, herdam a cor do texto).

function Svg({ className = 'h-5 w-5', children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

// Reserva: uma prancheta com um visto
export const IconeReserva = (p) => (
  <Svg {...p}>
    <rect x="5" y="4.5" width="14" height="16" rx="2" />
    <path d="M9 3.5h6v2.5H9z" />
    <path d="m9 13 2 2 4-4.5" />
  </Svg>
);

export const IconeRelogio = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
);

export const IconeVisto = (p) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const IconeSeta = (p) => (
  <Svg {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);

export const IconeVoltar = (p) => (
  <Svg {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Svg>
);

export const IconeHorta = (p) => (
  <Svg {...p}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
);

export const IconePessoa = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
  </Svg>
);

// NOVO: levantamento (a caixa sai, seta para fora)
export const IconeEntrega = (p) => (
  <Svg {...p}>
    <path d="M4 10.5h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z" />
    <path d="M3 7.5h18v3H3z" />
    <path d="M12 3v6M9.5 5.5 12 3l2.5 2.5" />
  </Svg>
);

// NOVO: devolução (a caixa volta, seta para dentro)
export const IconeRecolha = (p) => (
  <Svg {...p}>
    <path d="M4 10.5h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z" />
    <path d="M3 7.5h18v3H3z" />
    <path d="M12 2.5v6M9.5 6 12 8.5 14.5 6" />
  </Svg>
);

// NOVO: pontos (uma medalha)
export const IconePontos = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="9" r="5.5" />
    <path d="m12 6.5.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z" />
    <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
  </Svg>
);


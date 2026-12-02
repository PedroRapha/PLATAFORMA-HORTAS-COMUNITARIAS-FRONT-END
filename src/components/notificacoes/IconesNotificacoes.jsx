// src/components/notificacoes/IconesNotificacoes.jsx
// Ícones das notificações (traço, 24×24, cor do texto), no mesmo estilo dos outros.

function Svg({ className = 'h-5 w-5', children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

export const IconeSino = (p) => (
  <Svg {...p}>
    <path d="M6 9.5a6 6 0 0 1 12 0c0 4.5 1.8 6 1.8 6H4.2S6 14 6 9.5" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </Svg>
);

// Lida: o envelope aberto · Não lida: o envelope fechado
export const IconeEnvelopeAberto = (p) => (
  <Svg {...p}>
    <path d="M3.5 10 12 4.5l8.5 5.5v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
    <path d="m3.5 10 8.5 5.5 8.5-5.5" />
  </Svg>
);
export const IconeEnvelope = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
    <path d="m4 7 8 6 8-6" />
  </Svg>
);

// Candidaturas: um documento com um visto
export const IconeDocumento = (p) => (
  <Svg {...p}>
    <path d="M14 3.5H7.5a1.5 1.5 0 0 0-1.5 1.5v14a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V7.5z" />
    <path d="M14 3.5v4h4M9.5 14l1.8 1.8 3.4-3.6" />
  </Svg>
);

// Talhões e atribuições: um canteiro
export const IconeTalhao = (p) => (
  <Svg {...p}>
    <rect x="3.5" y="12.5" width="17" height="7" rx="1.5" />
    <path d="M8 12.5V9.5M12 12.5V7M16 12.5V9.5" />
    <path d="M12 7c0-2 1.5-3.5 3.5-3.5C15.5 5.5 14 7 12 7M12 7c0-2-1.5-3.5-3.5-3.5C8.5 5.5 10 7 12 7" />
  </Svg>
);

// Colaborações: duas pessoas
export const IconeEquipa = (p) => (
  <Svg {...p}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
    <circle cx="17" cy="9" r="2.5" />
    <path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5" />
  </Svg>
);

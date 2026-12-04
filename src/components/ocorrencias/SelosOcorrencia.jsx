// src/components/ocorrencias/SelosOcorrencia.jsx
// Os selos pequenos: o estado ("Em análise") e a urgência ("▲ Alta").
import { ESTADOS, URGENCIAS } from './formatosOcorrencia.js';
import { IconeAlerta } from './IconesOcorrencias.jsx';

export function SeloEstado({ estado }) {
  const e = ESTADOS[estado];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-apoio font-semibold ${e.selo}`}>{e.texto}</span>;
}

export function SeloUrgencia({ urgencia }) {
  const u = URGENCIAS[urgencia];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-apoio font-semibold ${u.selo}`}>
      {urgencia === 'ALTA' && <IconeAlerta className="h-3.5 w-3.5" />}
      {urgencia === 'ALTA' ? 'Urgente' : `Urgência ${u.texto.toLowerCase()}`}
    </span>
  );
}

// src/components/reservas/SituacaoReserva.jsx
// O selo com a situação da reserva (vem calculada da API: "situacao").

export const SITUACOES = {
  AGENDADA: { texto: 'Agendada', classes: 'bg-suave text-principal', ponto: 'bg-principal' },
  A_DECORRER: { texto: 'A decorrer · por levantar', classes: 'bg-aviso-fundo text-aviso', ponto: 'bg-aviso' },
  NAO_LEVANTADA: { texto: 'Não levantada', classes: 'bg-erro-fundo text-erro', ponto: 'bg-erro' },
  LEVANTADA: { texto: 'Levantada', classes: 'bg-sucesso-fundo text-sucesso', ponto: 'bg-sucesso' },
  EM_ATRASO: { texto: 'Em atraso', classes: 'bg-erro-fundo text-erro', ponto: 'bg-erro' },
  DEVOLVIDA: { texto: 'Devolvida', classes: 'border border-contorno bg-fundo text-secundario', ponto: 'bg-sucesso' },
  CANCELADA: { texto: 'Cancelada', classes: 'border border-contorno bg-fundo text-secundario', ponto: 'bg-secundario' },
};

export default function SituacaoReserva({ situacao }) {
  const { texto, classes, ponto } = SITUACOES[situacao] ?? SITUACOES.AGENDADA;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-apoio font-semibold ${classes}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${ponto}`} />
      {texto}
    </span>
  );
}

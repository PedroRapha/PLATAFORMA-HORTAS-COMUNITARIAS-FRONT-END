// src/components/reservas/formatosReserva.js
// Datas, horas e textos das reservas, sempre no fuso de Lisboa.

// Os mesmos limites do back-end (validarReserva.js), para avisar antes de enviar
export const LIMITES = { DURACAO_MAXIMA_DIAS: 7, ANTECEDENCIA_MAXIMA_DIAS: 60 };

const UM_MINUTO = 60 * 1000;
const UMA_HORA = 60 * UM_MINUTO;
const UM_DIA = 24 * UMA_HORA;

const FUSO = 'Europe/Lisbon';
const fmtDia = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtDiaCurto = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, day: 'numeric', month: 'short' });
const fmtHora = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });
const fmtDataHora = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, dateStyle: 'short', timeStyle: 'short' });
const fmtChaveDia = new Intl.DateTimeFormat('sv-SE', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });

// "AAAA-MM-DD" de hoje (ou de daqui a N dias), para os <input type="date">
export const diaDaqui = (dias = 0) => fmtChaveDia.format(new Date(Date.now() + dias * UM_DIA));

// Junta "2026-12-03" + "09:00" (hora de Portugal, a do browser) → ISO para a API
export const paraISO = (data, hora) => new Date(`${data}T${hora}`).toISOString();

export const formatarDataHora = (iso) => fmtDataHora.format(new Date(iso));

// "qua., 3 de dez. de 2026 · 09:00–12:00" (mesmo dia) ou "3 de dez., 09:00 → 5 de dez., 18:00"
export const formatarPeriodo = (inicio, fim) => {
  const a = new Date(inicio);
  const b = new Date(fim);
  if (fmtChaveDia.format(a) === fmtChaveDia.format(b)) return `${fmtDia.format(a)} · ${fmtHora.format(a)}–${fmtHora.format(b)}`;
  return `${fmtDiaCurto.format(a)}, ${fmtHora.format(a)} → ${fmtDiaCurto.format(b)}, ${fmtHora.format(b)}`;
};

// Duração em texto: "45 min", "3 h", "3 h 30 min", "2 dias e 4 h"
export const duracaoTexto = (inicio, fim) => {
  const ms = new Date(fim) - new Date(inicio);
  const dias = Math.floor(ms / UM_DIA);
  const horas = Math.floor((ms % UM_DIA) / UMA_HORA);
  const minutos = Math.round((ms % UMA_HORA) / UM_MINUTO);
  if (dias > 0) return `${dias} ${dias === 1 ? 'dia' : 'dias'}${horas ? ` e ${horas} h` : ''}`;
  if (horas > 0) return `${horas} h${minutos ? ` ${minutos} min` : ''}`;
  return `${minutos} min`;
};

// "daqui a 2 dias", "daqui a 3 h", "daqui a 20 min" (para as que ainda não começaram)
export const tempoAte = (iso) => {
  const ms = new Date(iso) - Date.now();
  if (ms <= 0) return 'agora';
  if (ms >= UM_DIA) {
    const d = Math.round(ms / UM_DIA);
    return `daqui a ${d} ${d === 1 ? 'dia' : 'dias'}`;
  }
  if (ms >= UMA_HORA) return `daqui a ${Math.round(ms / UMA_HORA)} h`;
  return `daqui a ${Math.max(1, Math.round(ms / UM_MINUTO))} min`;
};

// Confirma o período antes de pedir à API (as mesmas regras do back-end).
// Devolve { inicio?: "erro", fim?: "erro" } (vazio = está bom)
export const validarPeriodo = ({ dataInicio, horaInicio, dataFim, horaFim }) => {
  const erros = {};
  if (!dataInicio || !horaInicio) erros.inicio = 'Indique a data e a hora de início.';
  if (!dataFim || !horaFim) erros.fim = 'Indique a data e a hora de fim.';
  if (Object.keys(erros).length) return erros;

  const inicio = new Date(`${dataInicio}T${horaInicio}`);
  const fim = new Date(`${dataFim}T${horaFim}`);
  const agora = Date.now();

  if (fim <= inicio) erros.fim = 'O fim tem de ser depois do início.';
  else if (fim - inicio > LIMITES.DURACAO_MAXIMA_DIAS * UM_DIA) erros.fim = `Uma reserva dura no máximo ${LIMITES.DURACAO_MAXIMA_DIAS} dias: 
  o fim pode ir até ${formatarDataHora(inicio.getTime() + LIMITES.DURACAO_MAXIMA_DIAS * UM_DIA)}.`;
  if (inicio.getTime() < agora - 5 * UM_MINUTO) erros.inicio = 'O início não pode ser no passado.';
  else if (inicio.getTime() > agora + LIMITES.ANTECEDENCIA_MAXIMA_DIAS * UM_DIA)
    erros.inicio = `Só pode reservar até ${LIMITES.ANTECEDENCIA_MAXIMA_DIAS} dias antes.`;
  return erros;
};

// "2× Enxada" → para os resumos curtos
export const textoItem = (item) => `${item.quantidade}× ${item.nome}`;

/* ---------- Levantamento, devolução e pontos (RF066 a RF073) ---------- */

// Os mesmos valores do back-end
export const PONTOS = { MAXIMO: 100, NAO_LEVANTADA: 20, DIAS_REPOSICAO: 30 };
export const ANTECEDENCIA_LEVANTAMENTO_MIN = 60;

// O estado de conservação: texto e cores do selo
export const CONSERVACAO = {
  BOM: { texto: 'Bom', classes: 'bg-sucesso-fundo text-sucesso' },
  COM_DESGASTE: { texto: 'Com desgaste', classes: 'bg-aviso-fundo text-aviso' },
  DANIFICADO: { texto: 'Danificado', classes: 'bg-erro-fundo text-erro' },
};

// Minutos de atraso (igual ao back-end: minutos completos depois do fim)
export const minutosDeAtraso = (fim, quando = new Date()) =>
  Math.max(0, Math.floor((new Date(quando) - new Date(fim)) / UM_MINUTO));

// 47 → "47 min" · 95 → "1 h 35 min" · 1500 → "1 dia e 1 h"
export const textoMinutos = (minutos) => duracaoTexto(0, minutos * UM_MINUTO);

// Date → "2026-12-01T17:05" (hora de Portugal), o formato do <input type="datetime-local">
const fmtLocal = new Intl.DateTimeFormat('sv-SE', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
export const paraDataHoraLocal = (data) => fmtLocal.format(new Date(data)).replace(' ', 'T');

// "20 de dezembro" (para a previsão da reposição)
const fmtDiaMes = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, day: 'numeric', month: 'long' });
export const formatarDiaMes = (iso) => fmtDiaMes.format(new Date(iso));
export const formatarDia = (dia) => fmtDiaMes.format(new Date(`${dia}T00:00:00.000Z`));

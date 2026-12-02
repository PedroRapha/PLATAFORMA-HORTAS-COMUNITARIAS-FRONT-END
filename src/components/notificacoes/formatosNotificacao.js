// src/components/notificacoes/formatosNotificacao.js
// Tudo o que é "como se mostra" uma notificação: o ícone e a cor do tipo, o dia e o "há 5 min".
import { IconeReserva, IconePontos } from '../reservas/IconesReservas.jsx';
import { IconeDocumento, IconeEquipa, IconeSino, IconeTalhao } from './IconesNotificacoes.jsx';

const FUSO = 'Europe/Lisbon';
const UM_MINUTO = 60 * 1000;
const UMA_HORA = 60 * UM_MINUTO;
const UM_DIA = 24 * UMA_HORA;

/* ---------- O ícone e a cor de cada tipo ---------- */

// Os tipos são textos ("RESERVA_CANCELADA", "CANDIDATURA_APROVADA", ...). Escolhe-se pelo início do nome,
// por isso um tipo novo do mesmo grupo (ex.: "RESERVA_LEMBRETE") fica logo com o ícone certo.
// ⚠️ Se o vosso colega usa outros nomes nos tipos, acrescentem aqui o início deles.
const GRUPOS = [
  { prefixo: 'RESERVA_NAO_LEVANTADA', Icone: IconePontos, tom: 'erro' },
  { prefixo: 'RESERVA_DEVOLVIDA_ATRASO', Icone: IconePontos, tom: 'erro' },
  { prefixo: 'RESERVA_CANCELADA', Icone: IconeReserva, tom: 'aviso' },
  { prefixo: 'RESERVA', Icone: IconeReserva, tom: 'principal' },
  { prefixo: 'CANDIDATURA', Icone: IconeDocumento, tom: 'principal' },
  { prefixo: 'ATRIBUICAO', Icone: IconeTalhao, tom: 'principal' },
  { prefixo: 'COLABORACAO', Icone: IconeEquipa, tom: 'principal' },
];

// Palavras que, no nome do tipo, indicam uma má notícia (ficam a vermelho)
const NEGATIVOS = ['REJEITADA', 'RECUSADA', 'TERMINADA', 'CANCELADA'];

const TONS = {
  principal: 'bg-suave text-principal',
  aviso: 'bg-aviso-fundo text-aviso',
  erro: 'bg-erro-fundo text-erro',
};

export const aparenciaDoTipo = (tipo = '') => {
  const grupo = GRUPOS.find((g) => tipo.startsWith(g.prefixo));
  const tom = grupo?.tom === 'principal' && NEGATIVOS.some((p) => tipo.includes(p)) ? 'erro' : grupo?.tom ?? 'principal';
  return { Icone: grupo?.Icone ?? IconeSino, classes: TONS[tom] };
};


// A "chave" do dia em Portugal: "2026-12-01" (para agrupar e comparar dias)
const fmtChave = new Intl.DateTimeFormat('sv-SE', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' });
const chaveDoDia = (data) => fmtChave.format(new Date(data));

const fmtDiaSemana = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, weekday: 'long', day: 'numeric', month: 'long' });
const fmtDiaAno = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, day: 'numeric', month: 'long', year: 'numeric' });
const fmtHora = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, hour: '2-digit', minute: '2-digit' });

// O título de cada grupo: "Hoje", "Ontem", "sexta-feira, 27 de novembro" ou "3 de março de 2025"
export const tituloDoDia = (data, agora = new Date()) => {
  const chave = chaveDoDia(data);
  if (chave === chaveDoDia(agora)) return 'Hoje';
  if (chave === chaveDoDia(agora.getTime() - UM_DIA)) return 'Ontem';
  const mesmoAno = chave.slice(0, 4) === chaveDoDia(agora).slice(0, 4);
  return mesmoAno ? fmtDiaSemana.format(new Date(data)) : fmtDiaAno.format(new Date(data));
};

// Junta as notificações (já ordenadas, mais recentes primeiro) em grupos por dia:
// [{ chave: '2026-12-01', titulo: 'Hoje', notificacoes: [...] }, ...]
export const agruparPorDia = (notificacoes) => {
  const grupos = new Map(); // o Map mantém a ordem em que os dias aparecem
  for (const n of notificacoes) {
    const chave = chaveDoDia(n.criadaEm);
    if (!grupos.has(chave)) grupos.set(chave, { chave, titulo: tituloDoDia(n.criadaEm), notificacoes: [] });
    grupos.get(chave).notificacoes.push(n);
  }
  return [...grupos.values()];
};

// "agora mesmo", "há 5 min", "há 3 h"; depois de um dia, a hora ("14:05"), porque o dia já está no título do grupo
export const quandoFoi = (data) => {
  const ms = Date.now() - new Date(data);
  if (ms < UM_MINUTO) return 'agora mesmo';
  if (ms < UMA_HORA) return `há ${Math.floor(ms / UM_MINUTO)} min`;
  if (ms < 12 * UMA_HORA) return `há ${Math.floor(ms / UMA_HORA)} h`;
  return fmtHora.format(new Date(data));
};

// Para o title (ao passar o rato): a data e hora completas
export const dataCompleta = (data) => `${fmtDiaAno.format(new Date(data))}, ${fmtHora.format(new Date(data))}`;

// src/components/espacos/formatosIndisponibilidade.js
// Funções de datas e contas das indisponibilidades de recursos (RF059).
// As datas andam sempre como texto "AAAA-MM-DD": assim comparam-se como texto
// ("2026-11-20" < "2026-11-27") e não há surpresas com fusos horários.

export const soData = (valor) => valor.slice(0, 10);

// "2026-11-20" → "20/11/2026"
export const mostrarData = (valor) => soData(valor).split('-').reverse().join('/');

// O dia de hoje em Lisboa, "AAAA-MM-DD" (o formato sueco "sv-SE" escreve as datas assim)
export const hojeLisboa = () =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Lisbon',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const somarUmDia = (dia) => {
  const data = new Date(`${dia}T00:00:00.000Z`);
  data.setUTCDate(data.getUTCDate() + 1);
  return data.toISOString().slice(0, 10);
};

// Todos os dias de um período, como texto. (Limite de 2 anos, por segurança.)
export const diasDoPeriodo = (inicio, fim) => {
  const dias = [];
  for (let dia = soData(inicio); dia <= soData(fim) && dias.length < 731; dia = somarUmDia(dia)) dias.push(dia);
  return dias;
};

// Em que situação está uma indisponibilidade, hoje
export const ESTADOS_INDISPONIBILIDADE = {
  EM_VIGOR: { texto: 'Em vigor', classes: 'bg-aviso-fundo text-aviso' },
  AGENDADA: { texto: 'Agendada', classes: 'bg-suave text-principal' },
  TERMINADA: { texto: 'Terminada', classes: 'border border-contorno bg-fundo text-secundario' },
  CANCELADA: { texto: 'Cancelada', classes: 'border border-contorno bg-fundo text-secundario line-through' },
};

export const estadoDe = (item, hoje) => {
  if (!item.ativo) return 'CANCELADA';
  if (hoje < soData(item.dataInicio)) return 'AGENDADA';
  if (hoje > soData(item.dataFim)) return 'TERMINADA';
  return 'EM_VIGOR';
};

// Quantas unidades estão indisponíveis em cada dia: { "2026-11-20": 2, ... }
// idIgnorar: ao EDITAR, a própria indisponibilidade não conta (como no back-end)
export const ocupacaoPorDia = (indisponibilidades, idIgnorar) => {
  const porDia = {};
  for (const item of indisponibilidades) {
    if (!item.ativo || item.id === idIgnorar) continue;
    for (const dia of diasDoPeriodo(item.dataInicio, item.dataFim)) {
      porDia[dia] = (porDia[dia] ?? 0) + item.quantidade;
    }
  }
  return porDia;
};

// Os dias em que já NÃO sobra nenhuma unidade → riscados (×) no calendário.
// Formato que o calendário do colega espera: [{ inicio: "AAAA-MM-DD", fim: "AAAA-MM-DD" }]
// Dias seguidos juntam-se num só período.
export const periodosSemUnidades = (porDia, total) => {
  const cheios = Object.keys(porDia)
    .filter((dia) => porDia[dia] >= total)
    .sort();

  const periodos = [];
  for (const dia of cheios) {
    const ultimo = periodos[periodos.length - 1];
    if (ultimo && somarUmDia(ultimo.fim) === dia) ultimo.fim = dia;
    else periodos.push({ inicio: dia, fim: dia });
  }
  return periodos;
};

// Quantas unidades ainda se podem marcar num período (o pior dia é que manda)
export const maximoNoPeriodo = (porDia, inicio, fim, total) => {
  if (!inicio || !fim) return total;
  const piorDia = Math.max(0, ...diasDoPeriodo(inicio, fim).map((dia) => porDia[dia] ?? 0));
  return Math.max(0, total - piorDia);
};

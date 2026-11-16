// src/components/participantes/formatosParticipantes.js
// Funções pequenas para mostrar os participantes sempre da mesma maneira.

const UM_DIA_MS = 24 * 60 * 60 * 1000;

// Igual ao back-end: "a terminar" = ativa e com fim nos próximos 30 dias
export const DIAS_A_TERMINAR = 30;

// "Sofia Martins Costa" → "SC"
export const iniciais = (nome = '') => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (partes[0][0] + ultima).toUpperCase();
};

// 12.5 → "12,5 m²"
export const formatarArea = (area) =>
  `${Number(area).toLocaleString('pt-PT', { maximumFractionDigits: 2 })} m²`;

// "2026-10-02T00:00:00.000Z" → há quanto tempo, em texto ("há 3 meses")
export const tempoDecorrido = (iso) => {
  const dias = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / UM_DIA_MS));
  if (dias === 0) return 'desde hoje';
  if (dias < 30) return `há ${dias} dia${dias === 1 ? '' : 's'}`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return `há ${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  const anos = Math.floor(dias / 365);
  return `há ${anos} ano${anos === 1 ? '' : 's'}`;
};

// Que parte do período (início → fim previsto) já passou: um número de 0 a 1, para a barra
export const progressoPeriodo = (inicio, fim) => {
  const i = new Date(inicio).getTime();
  const f = new Date(fim).getTime();
  if (f <= i) return 1;
  return Math.min(1, Math.max(0, (Date.now() - i) / (f - i)));
};

// Os "diasRestantes" que vêm da API → o texto e o nível de alerta a mostrar
//   nivel: "erro" (o fim já passou), "aviso" (≤ 30 dias) ou "normal"
export const situacaoPrazo = (dias) => {
  if (dias == null) return null;
  if (dias < 0) {
    const n = -dias;
    return { nivel: 'erro', texto: `Fim previsto ultrapassado há ${n} dia${n === 1 ? '' : 's'}` };
  }
  if (dias === 0) return { nivel: 'aviso', texto: 'Termina hoje' };
  if (dias <= DIAS_A_TERMINAR) return { nivel: 'aviso', texto: `Faltam ${dias} dia${dias === 1 ? '' : 's'}` };
  return { nivel: 'normal', texto: `Faltam ${dias} dias` };
};

// As duas listas da API têm formas diferentes; aqui ficam iguais, para um só cartão servir as duas.
export const deAtribuicao = (a) => ({
  chave: `ut-${a.id}`,
  tipo: 'UT',
  id: a.id,
  estado: a.estado,
  pessoa: a.utilizador,
  dataInicio: a.dataInicio,
  dataFim: a.dataFim,
  idCandidatura: a.candidatura?.id,
  talhao: a.talhao,
  renovacoes: a.renovacoes ?? 0,
  diasRestantes: a.diasRestantes,
  motivoTermino: a.motivoTermino,
});

export const deColaboracao = (c) => ({
  chave: `col-${c.id}`,
  tipo: 'COL',
  id: c.id,
  estado: c.estado,
  pessoa: c.colaborador,
  dataInicio: c.dataInicio,
  dataFim: c.dataFim,
  idCandidatura: c.candidatura?.id,
});

// No separador "Todos" as duas listas juntam-se, por isso a ordem é feita aqui
export const ordenarParticipantes = (lista, ordenar) => {
  const copia = [...lista];
  const data = (p) => new Date(p.dataInicio).getTime();
  if (ordenar === 'antigas') return copia.sort((a, b) => data(a) - data(b));
  if (ordenar === 'nome') {
    return copia.sort((a, b) => a.pessoa.nomeCompleto.localeCompare(b.pessoa.nomeCompleto, 'pt'));
  }
  return copia.sort((a, b) => data(b) - data(a)); // "recentes"
};

import { pedido } from './api.js';

// → { dados: { atribuicoes, contagem: { ATIVA, TERMINADA, A_TERMINAR } } }
export const listarAtribuicoesHorta = (idHorta, filtros = {}) =>
  pedido(`/atribuicoes/horta/${idHorta}`, { method: 'GET', params: filtros });


// → { dados: { colaboracoes, contagem: { ATIVA, TERMINADA } } }
export const listarColaboracoesHorta = (idHorta, filtros = {}) =>
  pedido(`/horta/${idHorta}/colaboracoes`, { method: 'GET', params: filtros });

// POST /hortas/:idHorta/colaboracoes/:idColaboracao/terminar   corpo: { motivo? }
export const terminarColaboracao = (idHorta, idColaboracao, motivo) =>
  pedido(`/horta/${idHorta}/colaboracoes/${idColaboracao}/terminar`, {
    method: 'POST',
    data: motivo ? { motivo } : {},
  });
import { pedido, obterToken } from './auth.service.js';

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

// → { dados: { atribuicoes, contagem: { ATIVA, TERMINADA, A_TERMINAR } } }
export const listarAtribuicoesHorta = (idHorta, filtros = {}) =>
  pedido(`/atribuicoes/horta/${idHorta}`, { method: 'GET', params: filtros, headers: comToken() });


// → { dados: { colaboracoes, contagem: { ATIVA, TERMINADA } } }
export const listarColaboracoesHorta = (idHorta, filtros = {}) =>
  pedido(`/horta/${idHorta}/colaboracoes`, { method: 'GET', params: filtros, headers: comToken() });

// POST /hortas/:idHorta/colaboracoes/:idColaboracao/terminar   corpo: { motivo? }
export const terminarColaboracao = (idHorta, idColaboracao, motivo) =>
  pedido(`/horta/${idHorta}/colaboracoes/${idColaboracao}/terminar`, {
    method: 'POST',
    data: motivo ? { motivo } : {},
    headers: comToken(),
  });
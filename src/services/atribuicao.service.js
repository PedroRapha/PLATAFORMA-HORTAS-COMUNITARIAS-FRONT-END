import { pedido } from './api.js';

const base = '/atribuicoes';

export const listarCandidaturasElegiveis = (idHorta) =>
    pedido(`${base}/hortas/${idHorta}/candidaturas`);

export const listarTalhoesDisponiveis = (idHorta, dataInicio, dataFim) =>
    pedido(`${base}/hortas/${idHorta}/talhoes-disponiveis`, {
        params: { dataInicio, dataFim },
    });

export const listarAtribuicoesDoTalhao = (idTalhao, params) =>
    pedido(`${base}/talhoes/${idTalhao}`, {
        params,
    });

export const listarMinhasAtribuicoes = () =>
    pedido(`${base}/minhas`);

export const listarAtribuicoesDoUtilizador = (idUtilizador) =>
    pedido(`${base}/utilizadores/${idUtilizador}`);

export const obterAtribuicao = (id) =>
    pedido(`${base}/${id}`);

export const criarAtribuicao = (dados) =>
    pedido(base, {
        method: 'POST',
        data: dados,
    });

export const atualizarAtribuicao = (id, dados) =>
    pedido(`${base}/${id}`, {
        method: 'PUT',
        data: dados,
    });

export const terminarAtribuicao = (id, motivo) =>
    pedido(`${base}/${id}/terminar`, {
        method: 'PATCH',
        data: { motivo },
    });

export const cancelarAtribuicao = (id, motivo) =>
    pedido(`${base}/${id}/cancelar`, {
        method: 'PATCH',
        data: { motivo },
    });
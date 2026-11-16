import { pedido, obterToken } from "./auth.service.js";

const base = '/atribuicoes';

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarCandidaturasElegiveis = (idHorta) =>
    pedido(`${base}/hortas/${idHorta}/candidaturas`, {
        headers: comToken(),
    });

export const listarTalhoesDisponiveis = (idHorta, dataInicio, dataFim) =>
    pedido(`${base}/hortas/${idHorta}/talhoes-disponiveis`, {
        headers: comToken(),
        params: { dataInicio, dataFim },
    });

export const listarAtribuicoesDoTalhao = (idTalhao, params) =>
    pedido(`${base}/talhoes/${idTalhao}`, {
        headers: comToken(),
        params,
    });

export const listarMinhasAtribuicoes = () =>
    pedido(`${base}/minhas`, {
        headers: comToken(),
    });

export const listarAtribuicoesDoUtilizador = (idUtilizador) =>
    pedido(`${base}/utilizadores/${idUtilizador}`, {
        headers: comToken(),
    });

export const obterAtribuicao = (id) =>
    pedido(`${base}/${id}`, {
        headers: comToken(),
    });

export const criarAtribuicao = (dados) =>
    pedido(base, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const atualizarAtribuicao = (id, dados) =>
    pedido(`${base}/${id}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

export const terminarAtribuicao = (id, motivo) =>
    pedido(`${base}/${id}/terminar`, {
        method: 'PATCH',
        headers: comToken(),
        data: { motivo },
    });

export const cancelarAtribuicao = (id, motivo) =>
    pedido(`${base}/${id}/cancelar`, {
        method: 'PATCH',
        headers: comToken(),
        data: { motivo },
    });
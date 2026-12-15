import { pedido } from './api.js';

const base = '/indisponibilidade';

export const listarIndisponibilidadesDeTalhoes = () =>
    pedido(`${base}/talhoes`);

export const criarIndisponibilidade = (dados) =>
    pedido(base, {
        method: 'POST',
        data: dados,
    });

export const atualizarIndisponibilidade = (id, dados) =>
    pedido(`${base}/${id}`, {
        method: 'PUT',
        data: dados,
    });

export const cancelarIndisponibilidade = (id) =>
    pedido(`${base}/${id}`, {
        method: 'DELETE',
    });

export const listarIndisponibilidadesDoRecurso = (idRecurso, estado = 'TODAS') =>
    pedido(`${base}/recursos/${idRecurso}`, {
        params: { estado },
    });

// dados: { idRecurso, quantidade, dataInicio: "AAAA-MM-DD", dataFim: "AAAA-MM-DD", motivo }
export const criarIndisponibilidadeRecurso = (dados) =>
    pedido(`${base}/recursos`, {
        method: 'POST',
        data: dados,
    });

export const atualizarIndisponibilidadeRecurso = (id, dados) =>
    pedido(`${base}/recursos/${id}`, {
        method: 'PUT',
        data: dados,
    });

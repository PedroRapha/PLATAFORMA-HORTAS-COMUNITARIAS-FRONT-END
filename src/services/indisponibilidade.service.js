import { pedido, obterToken } from './auth.service.js';

const base = '/indisponibilidade';

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarIndisponibilidadesDeTalhoes = () =>
    pedido(`${base}/talhoes`, { headers: comToken() });

export const criarIndisponibilidade = (dados) =>
    pedido(base, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const atualizarIndisponibilidade = (id, dados) =>
    pedido(`${base}/${id}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

export const cancelarIndisponibilidade = (id) =>
    pedido(`${base}/${id}`, {
        method: 'DELETE',
        headers: comToken(),
    });

export const listarIndisponibilidadesDoRecurso = (idRecurso, estado = 'TODAS') =>
    pedido(`${base}/recursos/${idRecurso}`, {
        params: { estado },
        headers: comToken(),
    });

// dados: { idRecurso, quantidade, dataInicio: "AAAA-MM-DD", dataFim: "AAAA-MM-DD", motivo }
export const criarIndisponibilidadeRecurso = (dados) =>
    pedido(`${base}/recursos`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const atualizarIndisponibilidadeRecurso = (id, dados) =>
    pedido(`${base}/recursos/${id}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

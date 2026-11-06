import { pedido, obterToken } from './auth.service.js';

const base = '/indisponibilidade';

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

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

export const cancelarIndisponiblidade = (id) =>
    pedido(`${base}/${id}`, {
        method: 'DELETE',
        headers: comToken(),
    });
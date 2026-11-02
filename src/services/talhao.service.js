import { pedido, obterToken } from './auth.service.js';

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarTalhoesPorHorta = (idHorta) =>
    pedido(`/horta/${idHorta}/talhoes`, { headers: comToken() });

export const obterTalhao = (idTalhao) =>
    pedido(`/talhao/${idTalhao}`, { headers: comToken() });

export const criarTalhao = (dados) =>
    pedido('/talhao', {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const editarTalhao = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });
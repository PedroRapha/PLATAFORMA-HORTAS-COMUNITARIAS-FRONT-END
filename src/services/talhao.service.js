import { pedido } from './api.js';

export const listarTalhoesPorHorta = (idHorta, estado = 'ATUAIS') =>
    pedido(`/horta/${idHorta}/talhoes`, {
        params: { estado },
    });

export const obterTalhao = (idTalhao) =>
    pedido(`/talhao/${idTalhao}`);

export const criarTalhao = (dados) =>
    pedido('/talhao', {
        method: 'POST',
        data: dados,
    });

export const editarTalhao = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}`, {
        method: 'PUT',
        data: dados,
    });

export const arquivarTalhao = (idTalhao) =>
    pedido(`/talhao/${idTalhao}/arquivar`, {
        method: 'PATCH',
    })
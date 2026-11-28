import { pedido, obterToken } from './auth.service.js';

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarTalhoesPorHorta = (idHorta, estado = 'ATUAIS') =>
    pedido(`/horta/${idHorta}/talhoes`, {
        headers: comToken(),
        params: { estado },
    });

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

export const arquivarTalhao = (idTalhao) =>
    pedido(`/talhao/${idTalhao}/arquivar`, {
        method: 'PATCH',
        headers: comToken(),
    })
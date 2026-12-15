import { pedido } from './api.js';

export const criarCanteiro = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}/canteiros`, {
        method: 'POST',
        data: dados,
    });

export const editarCanteiro = (idCanteiro, dados) =>
    pedido(`/canteiros/${idCanteiro}`, {
        method: 'PUT',
        data: dados,
    });

export const desativarCanteiro = (idCanteiro) =>
    pedido(`/canteiros/${idCanteiro}/desativar`, {
        method: 'PATCH',
    });
import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const criarCanteiro = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}/canteiros`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const editarCanteiro = (idCanteiro, dados) =>
    pedido(`/canteiros/${idCanteiro}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

export const desativarCanteiro = (idCanteiro) =>
    pedido(`/canteiros/${idCanteiro}/desativar`, {
        method: 'PATCH',
        headers: comToken(),
    });
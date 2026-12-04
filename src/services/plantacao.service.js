import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarPlantacoesDoCanteiro = (idCanteiro) =>
    pedido(`/canteiros/${idCanteiro}/plantacoes`, {
        headers: comToken(),
    });

export const obterPlantacao = (idPlantacao) =>
    pedido(`/plantacoes/${idPlantacao}`, {
        headers: comToken(),
    })

export const listarCulturas = () =>
    pedido(`/culturas`, {
        headers: comToken(),
    });

export const criarPlantacao = (idCanteiro, dados) =>
    pedido(`/canteiros/${idCanteiro}/plantacoes`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const editarPlantacao = (idPlantacao, dados) =>
    pedido(`/plantacoes/${idPlantacao}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

export const cancelarPlantacao = (idPlantacao) =>
    pedido(`/plantacoes/${idPlantacao}/cancelar`, {
        method: 'PATCH',
        headers: comToken(),
    });

export const registarColheita = (idPlantacao, dados) =>
    pedido(`/plantacoes/${idPlantacao}/colher`, {
        method: 'PATCH',
        headers: comToken(),
        data: dados,
    });
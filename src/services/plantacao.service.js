import { pedido } from './api.js';

export const listarPlantacoesDoCanteiro = (idCanteiro) =>
    pedido(`/canteiros/${idCanteiro}/plantacoes`);

export const obterPlantacao = (idPlantacao) =>
    pedido(`/plantacoes/${idPlantacao}`)

export const listarCulturas = () =>
    pedido(`/culturas`);

export const criarPlantacao = (idCanteiro, dados) =>
    pedido(`/canteiros/${idCanteiro}/plantacoes`, {
        method: 'POST',
        data: dados,
    });

export const editarPlantacao = (idPlantacao, dados) =>
    pedido(`/plantacoes/${idPlantacao}`, {
        method: 'PUT',
        data: dados,
    });

export const cancelarPlantacao = (idPlantacao) =>
    pedido(`/plantacoes/${idPlantacao}/cancelar`, {
        method: 'PATCH',
    });

export const registarColheita = (idPlantacao, dados) =>
    pedido(`/plantacoes/${idPlantacao}/colher`, {
        method: 'PATCH',
        data: dados,
    });
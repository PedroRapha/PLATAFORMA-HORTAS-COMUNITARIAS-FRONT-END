import { pedido } from './api.js';

export const listarTarefasDoTalhao = (idTalhao, filtros) =>
    pedido(`/talhao/${idTalhao}/tarefas`, {
        params: filtros,
    });

export const obterTarefa = (idTarefa) =>
    pedido(`/tarefas/${idTarefa}`);

export const criarTarefa = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}/tarefas`, {
        method: 'POST',
        data: dados,
    });

export const editarTarefa = (idTarefa, dados) =>
    pedido(`/tarefas/${idTarefa}`, {
        method: 'PUT',
        data: dados,
    });

export const registarExecucao = (idTarefa, dados) =>
    pedido(`/tarefas/${idTarefa}/execucoes`, {
        method: 'POST',
        data: dados,
    });

export const cancelarTarefa = (idTarefa) =>
    pedido(`/tarefas/${idTarefa}/cancelar`, {
        method: 'PATCH',
    });

export const criarTarefaZonaComum = (idHorta, idZona, dados) =>
    pedido(`/horta/${idHorta}/zonas-comuns/${idZona}/tarefas`, {
        method: 'POST',
        data: dados,
    });
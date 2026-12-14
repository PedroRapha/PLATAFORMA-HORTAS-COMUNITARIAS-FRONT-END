import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({
    Authorization: `Bearer ${obterToken()}`,
});

export const listarTarefasDoTalhao = (idTalhao, filtros) =>
    pedido(`/talhao/${idTalhao}/tarefas`, {
        headers: comToken(),
        params: filtros,
    });

export const obterTarefa = (idTarefa) =>
    pedido(`/tarefas/${idTarefa}`, {
        headers: comToken(),
    });

export const criarTarefa = (idTalhao, dados) =>
    pedido(`/talhao/${idTalhao}/tarefas`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const editarTarefa = (idTarefa, dados) =>
    pedido(`/tarefas/${idTarefa}`, {
        method: 'PUT',
        headers: comToken(),
        data: dados,
    });

export const registarExecucao = (idTarefa, dados) =>
    pedido(`/tarefas/${idTarefa}/execucoes`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });

export const cancelarTarefa = (idTarefa) =>
    pedido(`/tarefas/${idTarefa}/cancelar`, {
        method: 'PATCH',
        headers: comToken(),
    });

export const criarTarefaZonaComum = (idHorta, idZona, dados) =>
    pedido(`/horta/${idHorta}/zonas-comuns/${idZona}/tarefas`, {
        method: 'POST',
        headers: comToken(),
        data: dados,
    });
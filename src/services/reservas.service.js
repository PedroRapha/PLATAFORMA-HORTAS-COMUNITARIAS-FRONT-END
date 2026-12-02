import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

const daHorta = (idHorta) => `/horta/${idHorta}/reservas`;

// RF060: recursos da horta com a quantidade disponível no período (datas em ISO)
// → { dados: { inicio, fim, recursos: [{ id, nome, estado, categoria, total, disponivel }] } }
export const consultarDisponibilidade = (idHorta, inicio, fim) =>
  pedido(`${daHorta(idHorta)}/disponibilidade`, {
    method: "GET",
    params: { inicio, fim },
    headers: comToken(),
  });

// RF061: { inicio, fim, itens: [{ idRecurso, quantidade }] }
export const criarReserva = (idHorta, dados) =>
  pedido(daHorta(idHorta), {
    method: "POST",
    data: dados,
    headers: comToken(),
  });

// RF063: as minhas (estado: ATUAIS | HISTORICO | TODAS)
export const listarMinhasReservas = (estado = "ATUAIS") =>
  pedido("/reservas/minhas", {
    method: "GET",
    params: { estado },
    headers: comToken(),
  });

export const obterReserva = (idReserva) =>
  pedido(`/reservas/${idReserva}`, { method: "GET", headers: comToken() });

// RF064: cancelar a minha (motivo opcional)
export const cancelarMinhaReserva = (idReserva, motivo) =>
  pedido(`/reservas/${idReserva}/cancelar`, {
    method: "POST",
    data: motivo ? { motivo } : {},
    headers: comToken(),
  });

// RF065: o Gestor (filtros: estado, pesquisa, de, ate, ordenar)
export const listarReservasHorta = (idHorta, filtros = {}) =>
  pedido(daHorta(idHorta), {
    method: "GET",
    params: filtros,
    headers: comToken(),
  });

export const cancelarReservaGestor = (idHorta, idReserva, motivo) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/cancelar`, {
    method: "POST",
    data: { motivo },
    headers: comToken(),
  });

export const registarLevantamento = (idHorta, idReserva, dados) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/levantamento`, {
    method: "POST",
    data: dados,
    headers: comToken(),
  });

export const registarDevolucao = (idHorta, idReserva, dados) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/devolucao`, {
    method: "POST",
    data: dados,
    headers: comToken(),
  });

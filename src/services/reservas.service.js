import { pedido } from './api.js';

const daHorta = (idHorta) => `/horta/${idHorta}/reservas`;

// RF060: recursos da horta com a quantidade disponível no período (datas em ISO)
// → { dados: { inicio, fim, recursos: [{ id, nome, estado, categoria, total, disponivel }] } }
export const consultarDisponibilidade = (idHorta, inicio, fim) =>
  pedido(`${daHorta(idHorta)}/disponibilidade`, {
    method: "GET",
    params: { inicio, fim },
  });

// RF061: { inicio, fim, itens: [{ idRecurso, quantidade }] }
export const criarReserva = (idHorta, dados) =>
  pedido(daHorta(idHorta), {
    method: "POST",
    data: dados,
  });

// RF063: as minhas (estado: ATUAIS | HISTORICO | TODAS)
export const listarMinhasReservas = (estado = "ATUAIS") =>
  pedido("/reservas/minhas", {
    method: "GET",
    params: { estado },
  });

export const obterReserva = (idReserva) =>
  pedido(`/reservas/${idReserva}`);

// RF064: cancelar a minha (motivo opcional)
export const cancelarMinhaReserva = (idReserva, motivo) =>
  pedido(`/reservas/${idReserva}/cancelar`, {
    method: "POST",
    data: motivo ? { motivo } : {},
  });

// RF065: o Gestor (filtros: estado, pesquisa, de, ate, ordenar)
export const listarReservasHorta = (idHorta, filtros = {}) =>
  pedido(daHorta(idHorta), {
    method: "GET",
    params: filtros,
  });

export const cancelarReservaGestor = (idHorta, idReserva, motivo) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/cancelar`, {
    method: "POST",
    data: { motivo },
  });

export const registarLevantamento = (idHorta, idReserva, dados) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/levantamento`, {
    method: "POST",
    data: dados,
  });

export const registarDevolucao = (idHorta, idReserva, dados) =>
  pedido(`${daHorta(idHorta)}/${idReserva}/devolucao`, {
    method: "POST",
    data: dados,
  });

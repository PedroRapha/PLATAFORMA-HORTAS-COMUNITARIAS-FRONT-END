import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

const zonas = (idHorta) => `/horta/${idHorta}/zonas-comuns`;
const recursos = (idHorta) => `/horta/${idHorta}/recursos`;
const CATEGORIAS = "/categorias-recursos";

/* ---------- Zonas comuns ---------- */

// → { dados: { zonas, contagem?, podeGerir } }
export const listarZonas = (idHorta, filtros = {}) =>
  pedido(zonas(idHorta), {
    method: "GET",
    params: filtros,
    headers: comToken(),
  });

export const criarZona = (idHorta, dados) =>
  pedido(zonas(idHorta), { method: "POST", data: dados, headers: comToken() });

// dados: só os campos que mudam ("" apaga um texto)
export const atualizarZona = (idHorta, idZona, dados) =>
  pedido(`${zonas(idHorta)}/${idZona}`, {
    method: "PATCH",
    data: dados,
    headers: comToken(),
  });

export const arquivarZona = (idHorta, idZona) =>
  pedido(`${zonas(idHorta)}/${idZona}/arquivar`, {
    method: "POST",
    headers: comToken(),
  });

export const reativarZona = (idHorta, idZona) =>
  pedido(`${zonas(idHorta)}/${idZona}/reativar`, {
    method: "POST",
    headers: comToken(),
  });

/* ---------- Recursos ---------- */

// → { dados: { recursos, contagem?, podeGerir } }
export const listarRecursos = (idHorta, filtros = {}) =>
  pedido(recursos(idHorta), {
    method: "GET",
    params: filtros,
    headers: comToken(),
  });

export const criarRecurso = (idHorta, dados) =>
  pedido(recursos(idHorta), {
    method: "POST",
    data: dados,
    headers: comToken(),
  });

export const atualizarRecurso = (idHorta, idRecurso, dados) =>
  pedido(`${recursos(idHorta)}/${idRecurso}`, {
    method: "PATCH",
    data: dados,
    headers: comToken(),
  });

/* ---------- Categorias (comuns a todas as hortas; geridas pelo Administrador) ---------- */

// → { dados: { categorias, podeGerir } }
export const listarCategorias = () =>
  pedido(CATEGORIAS, { method: "GET", headers: comToken() });

export const criarCategoria = (dados) =>
  pedido(CATEGORIAS, { method: "POST", data: dados, headers: comToken() });

export const atualizarCategoria = (idCategoria, dados) =>
  pedido(`${CATEGORIAS}/${idCategoria}`, {
    method: "PATCH",
    data: dados,
    headers: comToken(),
  });

export const apagarCategoria = (idCategoria) =>
  pedido(`${CATEGORIAS}/${idCategoria}`, {
    method: "DELETE",
    headers: comToken(),
  });

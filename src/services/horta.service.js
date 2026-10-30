import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

/* ---------- Hortas ---------- */

// GET /hortas/gestao?pesquisa=...  → { dados: { hortas, podeCriarHortas } }
// O axios junta os "params" ao URL e trata dos acentos e espaços.
export const listarHortas = (pesquisa = "") =>
  pedido("/horta/gestao", {
    method: "GET",
    params: pesquisa ? { pesquisa } : {},
    headers: comToken(),
  });

// GET /hortas/:idHorta  → { dados: { horta } }
export const obterHorta = (idHorta) =>
  pedido(`/horta/${idHorta}`, { method: "GET", headers: comToken() });

// POST /hortas (RF026)  → 201 { dados: { horta } }
export const criarHorta = (dados) =>
  pedido("/horta", { method: "POST", data: dados, headers: comToken() });

// PATCH /hortas/:idHorta (RF027): só os campos alterados  → { dados: { horta } }
export const atualizarHorta = (idHorta, alteracoes) =>
  pedido(`/horta/${idHorta}`, {
    method: "PATCH",
    data: alteracoes,
    headers: comToken(),
  });

/* ---------- O Gestor de uma horta ---------- */

// GET /hortas/:idHorta/gestor  → { dados: { gestor } } (gestor pode ser null)
export const obterGestor = (idHorta) =>
  pedido(`/horta/${idHorta}/gestor`, { method: "GET", headers: comToken() });

// PUT /hortas/:idHorta/gestor (RF017 / RF019): define ou substitui
export const definirGestor = (idHorta, idUtilizador) =>
  pedido(`/horta/${idHorta}/gestor`, {
    method: "PUT",
    data: { idUtilizador },
    headers: comToken(),
  });

// DELETE /hortas/:idHorta/gestor (RF019)
export const retirarGestor = (idHorta) =>
  pedido(`/horta/${idHorta}/gestor`, {
    method: "DELETE",
    headers: comToken(),
  });

/* ---------- Utilizadores ---------- */

export const pesquisarUtilizadores = (pesquisa) =>
  pedido("/utilizadores", {
    method: "GET",
    params: { pesquisa },
    headers: comToken(),
  });

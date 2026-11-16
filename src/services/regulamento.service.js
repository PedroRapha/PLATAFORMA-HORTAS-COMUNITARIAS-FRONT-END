import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

// → { dados: { horta, emVigor, versoes } }  (emVigor traz o conteúdo; a lista não)
export const listarVersoesRegulamento = (idHorta) =>
  pedido(`/horta/${idHorta}/regulamentos`, {
    method: "GET",
    headers: comToken(),
  });

// → { dados: { regulamento } }  (com o conteúdo)
export const obterVersaoRegulamento = (idHorta, idRegulamento) =>
  pedido(`/horta/${idHorta}/regulamentos/${idRegulamento}`, {
    method: "GET",
    headers: comToken(),
  });

// → 201 { dados: { regulamento } }
export const publicarVersaoRegulamento = (idHorta, conteudo) =>
  pedido(`/horta/${idHorta}/regulamentos`, {
    method: "POST",
    data: { conteudo },
    headers: comToken(),
  });

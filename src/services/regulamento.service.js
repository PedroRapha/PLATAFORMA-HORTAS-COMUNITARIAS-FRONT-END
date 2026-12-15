import { pedido } from './api.js';

// → { dados: { horta, emVigor, versoes } }  (emVigor traz o conteúdo; a lista não)
export const listarVersoesRegulamento = (idHorta) =>
  pedido(`/horta/${idHorta}/regulamentos`);

// → { dados: { regulamento } }  (com o conteúdo)
export const obterVersaoRegulamento = (idHorta, idRegulamento) =>
  pedido(`/horta/${idHorta}/regulamentos/${idRegulamento}`);

// → 201 { dados: { regulamento } }
export const publicarVersaoRegulamento = (idHorta, conteudo) =>
  pedido(`/horta/${idHorta}/regulamentos`, {
    method: "POST",
    data: { conteudo },
  });

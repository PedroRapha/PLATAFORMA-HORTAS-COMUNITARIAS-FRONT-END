import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

// estado: TODAS | NAO_LIDAS | LIDAS
// → { dados: { notificacoes, contagem: { TODAS, NAO_LIDAS, LIDAS }, paginacao } }
export const listarNotificacoes = (estado = "TODAS", pagina = 1) =>
  pedido("/notificacoes", {
    method: "GET",
    params: { estado, pagina },
    headers: comToken(),
  });

// → { dados: { naoLidas } }  (para o sino da NavBar)
export const contarNaoLidas = () =>
  pedido("/notificacoes/contagem", { method: "GET", headers: comToken() });

// lida: true | false → { dados: { notificacao, naoLidas } }
export const marcarNotificacao = (idNotificacao, lida) =>
  pedido(`/notificacoes/${idNotificacao}`, {
    method: "PATCH",
    data: { lida },
    headers: comToken(),
  });

export const marcarTodasLidas = () =>
  pedido("/notificacoes/lidas", { method: "PATCH", headers: comToken() });

// O sino e a página estão em sítios diferentes do ecrã. Quando a página muda alguma coisa,
// avisa o sino com este evento do browser, para o número atualizar logo (sem esperar pelo próximo minuto).
export const EVENTO_ATUALIZADAS = "notificacoes:atualizadas";
export const avisarSino = (naoLidas) =>
  window.dispatchEvent(
    new CustomEvent(EVENTO_ATUALIZADAS, { detail: { naoLidas } }),
  );

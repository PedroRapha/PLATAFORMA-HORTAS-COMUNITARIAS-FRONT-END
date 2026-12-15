import { pedido } from './api.js';

// estado: TODAS | NAO_LIDAS | LIDAS
// → { dados: { notificacoes, contagem: { TODAS, NAO_LIDAS, LIDAS }, paginacao } }
export const listarNotificacoes = (estado = "TODAS", pagina = 1) =>
  pedido("/notificacoes", {
    method: "GET",
    params: { estado, pagina },
  });

// → { dados: { naoLidas } }  (para o sino da NavBar)
export const contarNaoLidas = () =>
  pedido("/notificacoes/contagem");

// lida: true | false → { dados: { notificacao, naoLidas } }
export const marcarNotificacao = (idNotificacao, lida) =>
  pedido(`/notificacoes/${idNotificacao}`, {
    method: "PATCH",
    data: { lida },
  });

export const marcarTodasLidas = () =>
  pedido("/notificacoes/lidas", { method: "PATCH" });

// O sino e a página estão em sítios diferentes do ecrã. Quando a página muda alguma coisa,
// avisa o sino com este evento do browser, para o número atualizar logo (sem esperar pelo próximo minuto).
export const EVENTO_ATUALIZADAS = "notificacoes:atualizadas";
export const avisarSino = (naoLidas) =>
  window.dispatchEvent(
    new CustomEvent(EVENTO_ATUALIZADAS, { detail: { naoLidas } }),
  );

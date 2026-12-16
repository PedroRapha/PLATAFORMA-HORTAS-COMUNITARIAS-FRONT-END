import { pedido } from './api.js';

const daHorta = (idHorta) => `/hortas/${idHorta}/ocorrencias`;

/* ---------- Quem comunica (UT e Colaborador) ---------- */

// → { dados: { horta, talhoes, recursos, zonas } }
export const obterOpcoes = (idHorta) =>
  pedido(`${daHorta(idHorta)}/opcoes`);

// dados: { tipo, titulo, descricao, urgencia, local, idLocal?, foto? }
export const comunicarOcorrencia = (idHorta, dados) =>
  pedido(daHorta(idHorta), {
    method: "POST",
    data: dados,
  });

export const listarMinhas = (estado = "TODAS", pagina = 1) =>
  pedido("/ocorrencias/minhas", {
    method: "GET",
    params: { estado, pagina },
  });

export const obterOcorrencia = (id) =>
  pedido(`/ocorrencias/${id}`);

export const editarOcorrencia = (id, dados) =>
  pedido(`/ocorrencias/${id}`, {
    method: "PUT",
    data: dados,
  });

export const removerOcorrencia = (id) =>
  pedido(`/ocorrencias/${id}`, { method: "DELETE" });

/* ---------- Gestor ---------- */

// filtros: { estado, urgencia?, tipo?, pesquisa?, pagina, idTalhao? }
export const listarDaHorta = (idHorta, filtros) =>
  pedido(daHorta(idHorta), {
    method: "GET",
    params: filtros,
  });

// dados: { estado: 'EM_ANALISE' | 'RESOLVIDA', resposta? }
export const tratarOcorrencia = (idHorta, id, dados) =>
  pedido(`${daHorta(idHorta)}/${id}/tratamento`, {
    method: "PATCH",
    data: dados,
  });

/* ---------- A fotografia (Cloudinary) ---------- */
// 1) o servidor dá uma assinatura (o segredo do Cloudinary nunca sai do servidor);
// 2) o browser envia a imagem DIRETAMENTE ao Cloudinary com essa assinatura;
// 3) o endereço devolvido vai no "foto" da ocorrência (o servidor confirma que é da pasta certa).

export const enviarFoto = async (idHorta, ficheiro) => {
  const { ok, corpo } = await pedido(`${daHorta(idHorta)}/assinatura-foto`, {
    method: "POST",
  });
  if (!ok)
    throw new Error(
      corpo.mensagem ?? "Não foi possível preparar o envio da fotografia.",
    );
  const a = corpo.dados;

  const formulario = new FormData();
  formulario.append("file", ficheiro);
  formulario.append("api_key", a.apiKey);
  formulario.append("timestamp", a.timestamp);
  formulario.append("signature", a.signature);
  formulario.append("folder", a.folder);
  formulario.append("allowed_formats", a.allowed_formats);

  const resposta = await fetch(
    `https://api.cloudinary.com/v1_1/${a.cloudName}/image/upload`,
    { method: "POST", body: formulario },
  );
  const json = await resposta.json();
  if (!resposta.ok)
    throw new Error(json.error?.message ?? "O envio da fotografia falhou.");
  return json.secure_url;
};

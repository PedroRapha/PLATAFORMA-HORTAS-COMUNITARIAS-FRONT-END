import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });

const daHorta = (idHorta) => `/hortas/${idHorta}/ocorrencias`;

/* ---------- Quem comunica (UT e Colaborador) ---------- */

// → { dados: { horta, talhoes, recursos, zonas } }
export const obterOpcoes = (idHorta) =>
  pedido(`${daHorta(idHorta)}/opcoes`, { method: "GET", headers: comToken() });

// dados: { tipo, titulo, descricao, urgencia, local, idLocal?, foto? }
export const comunicarOcorrencia = (idHorta, dados) =>
  pedido(daHorta(idHorta), {
    method: "POST",
    data: dados,
    headers: comToken(),
  });

export const listarMinhas = (estado = "TODAS", pagina = 1) =>
  pedido("/ocorrencias/minhas", {
    method: "GET",
    params: { estado, pagina },
    headers: comToken(),
  });

export const obterOcorrencia = (id) =>
  pedido(`/ocorrencias/${id}`, { method: "GET", headers: comToken() });

export const editarOcorrencia = (id, dados) =>
  pedido(`/ocorrencias/${id}`, {
    method: "PUT",
    data: dados,
    headers: comToken(),
  });

export const removerOcorrencia = (id) =>
  pedido(`/ocorrencias/${id}`, { method: "DELETE", headers: comToken() });

/* ---------- Gestor ---------- */

// filtros: { estado, urgencia, tipo, pesquisa, pagina }
export const listarDaHorta = (idHorta, filtros) =>
  pedido(daHorta(idHorta), {
    method: "GET",
    params: filtros,
    headers: comToken(),
  });

// dados: { estado: 'EM_ANALISE' | 'RESOLVIDA', resposta? }
export const tratarOcorrencia = (idHorta, id, dados) =>
  pedido(`${daHorta(idHorta)}/${id}/tratamento`, {
    method: "PATCH",
    data: dados,
    headers: comToken(),
  });

/* ---------- A fotografia (Cloudinary) ---------- */
// 1) o servidor dá uma assinatura (o segredo do Cloudinary nunca sai do servidor);
// 2) o browser envia a imagem DIRETAMENTE ao Cloudinary com essa assinatura;
// 3) o endereço devolvido vai no "foto" da ocorrência (o servidor confirma que é da pasta certa).

export const enviarFoto = async (idHorta, ficheiro) => {
  const { ok, corpo } = await pedido(`${daHorta(idHorta)}/assinatura-foto`, {
    method: "POST",
    headers: comToken(),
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

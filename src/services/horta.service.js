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

  /* ---------- Foto da horta (Cloudinary) ---------- */

// 1. Pede ao NOSSO back-end a assinatura para enviar uma foto desta horta
//    → { dados: { assinatura: { timestamp, folder, allowed_formats, signature, apiKey, cloudName } } }
export const obterAssinaturaFoto = (idHorta) =>
  pedido(`/horta/${idHorta}/foto/assinatura`, { 
    method: 'POST', 
    headers: comToken() 
  });

// 2. Envia a imagem DIRETAMENTE para o Cloudinary, com a assinatura.
//    Usa o fetch (e não o "pedido"), porque o endereço é do Cloudinary e não da nossa API,
//    e porque NÃO pode levar o nosso token (o Cloudinary não precisa dele, e não o deve ver).
//    Devolve { ok, corpo }, onde corpo tem secure_url e public_id.
export const enviarFotoCloudinary = async (ficheiro, assinatura) => {
  const formulario = new FormData();
  formulario.append('file', ficheiro);
  formulario.append('api_key', assinatura.apiKey);
  formulario.append('timestamp', assinatura.timestamp);
  formulario.append('signature', assinatura.signature);
  // Têm de ser EXATAMENTE os valores assinados, senão o Cloudinary recusa o envio
  formulario.append('folder', assinatura.folder);
  formulario.append('allowed_formats', assinatura.allowed_formats);

  const resposta = await fetch(
    `https://api.cloudinary.com/v1_1/${assinatura.cloudName}/image/upload`,
    { method: 'POST', body: formulario }, // sem Content-Type: o browser trata dele com o FormData
  );

  const corpo = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, corpo };
};

export const listarTarefasDaHorta = (idHorta, filtros) =>
  pedido(`/horta/${idHorta}/tarefas`, {
    headers: comToken(),
    params: filtros,
  });

export const listarColaboradoresParaTarefas = (idHorta) =>
    pedido(`/horta/${idHorta}/tarefas/colaboradores`, {
        headers: comToken(),
    });
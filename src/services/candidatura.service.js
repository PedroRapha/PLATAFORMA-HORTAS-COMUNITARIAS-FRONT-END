import { pedido, obterToken } from "./auth.service.js";

const comToken = () => ({ Authorization: `Bearer ${obterToken()}` });


export const listarHortasDisponiveis = () =>
  pedido("/candidaturas/hortas", { method: "GET", headers: comToken() });

export const obterRegulamento = (idHorta) =>
  pedido(`/candidaturas/hortas/${idHorta}/regulamento`, {
    headers: comToken(),
  });

export const obterAssinaturaComprovativo = () =>
  pedido("/candidaturas/comprovativo/assinatura", {
    method: "POST",
    headers: comToken(),
  });

// Comprovativo, passo 2: envio DIRETO para o Cloudinary (sem o nosso token).
// Devolve { ok, corpo }, com corpo.secure_url, corpo.original_filename e corpo.format.
export const enviarComprovativoCloudinary = async (ficheiro, assinatura) => {
  const formulario = new FormData();
  formulario.append("file", ficheiro);
  formulario.append("api_key", assinatura.apiKey);
  formulario.append("timestamp", assinatura.timestamp);
  formulario.append("signature", assinatura.signature);
  // Têm de ser EXATAMENTE os valores assinados
  formulario.append("folder", assinatura.folder);
  formulario.append("allowed_formats", assinatura.allowed_formats);

  const resposta = await fetch(
    `https://api.cloudinary.com/v1_1/${assinatura.cloudName}/image/upload`,
    {
      method: "POST",
      body: formulario,
    },
  );

  const corpo = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, corpo };
};

export const submeterCandidatura = (dados) =>
  pedido("/candidaturas", { method: "POST", data: dados, headers: comToken() });

export const listarMinhasCandidaturas = () =>
  pedido("/candidaturas/minhas", { method: "GET", headers: comToken() });

export const obterCandidatura = (idCandidatura) =>
  pedido(`/candidaturas/${idCandidatura}`, {
    headers: comToken(),
  });

export const obterCandidaturaParaAtribuicao = (idCandidatura) =>
  pedido(`/candidaturas/gestao/${idCandidatura}`, {
    headers: comToken(),
  });
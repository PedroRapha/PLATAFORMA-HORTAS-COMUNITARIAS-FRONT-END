import { pedido } from './api.js';

export const listarHortasDisponiveis = () =>
  pedido("/candidaturas/hortas");

export const obterRegulamento = (idHorta) =>
  pedido(`/candidaturas/hortas/${idHorta}/regulamento`);

export const obterAssinaturaComprovativo = () =>
  pedido("/candidaturas/comprovativo/assinatura", {
    method: "POST",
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
  pedido("/candidaturas", { method: "POST", data: dados });

export const listarMinhasCandidaturas = () =>
  pedido("/candidaturas/minhas");

export const obterCandidatura = (idCandidatura) =>
  pedido(`/candidaturas/${idCandidatura}`);

export const obterCandidaturaParaAtribuicao = (idCandidatura) =>
  pedido(`/candidaturas/gestao/${idCandidatura}`);

// Aviliação de Candidaturas

export const listarCandidaturasHorta = (idHorta, filtros = {}) =>
  pedido(`/horta/${idHorta}/candidaturas`, {
    method: "GET",
    params: filtros,
  });

// GET /hortas/:idHorta/candidaturas/:id  → { dados: { candidatura } } (com "avisos")
export const obterCandidaturaHorta = (idHorta, idCandidatura) =>
  pedido(`/horta/${idHorta}/candidaturas/${idCandidatura}`);

// POST .../aprovar
export const aprovarCandidatura = (idHorta, idCandidatura) =>
  pedido(`/horta/${idHorta}/candidaturas/${idCandidatura}/aprovar`, {
    method: "POST",
  });

// POST .../reprovar   corpo: { motivo }
export const reprovarCandidatura = (idHorta, idCandidatura, motivo) =>
  pedido(`/horta/${idHorta}/candidaturas/${idCandidatura}/reprovar`, {
    method: "POST",
    data: { motivo },
  });

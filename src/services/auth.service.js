// src/services/auth.service.js (front-end)
// Faz os pedidos à API. As páginas não usam fetch diretamente: chamam estas funções.

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

// Função base: envia JSON e devolve { ok, status, corpo }
const pedido = async (caminho, opcoes = {}) => {
  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', ...opcoes.headers },
  });

  // Se a resposta não trouxer JSON, devolve um objeto vazio em vez de rebentar
  const corpo = await resposta.json().catch(() => ({}));

  return { ok: resposta.ok, status: resposta.status, corpo };
};

/* ---------- Pedidos à API ---------- */

export const registar = (dados) =>
  pedido('/auth/registo', { method: 'POST', body: JSON.stringify(dados) });

export const login = (dados) =>
  pedido('/auth/login', { method: 'POST', body: JSON.stringify(dados) });

export const pedirRecuperacao = (email) =>
  pedido('/auth/recuperar-palavra-passe', { method: 'POST', body: JSON.stringify({ email }) });

export const redefinirPalavraPasse = (dados) =>
  pedido('/auth/redefinir-palavra-passe', { method: 'POST', body: JSON.stringify(dados) });

// Rota protegida: envia o token no cabeçalho Authorization
export const obterPerfil = () =>
  pedido('/auth/perfil', { headers: { Authorization: `Bearer ${obterToken()}` } });

/* ---------- Sessão guardada no browser ---------- */

export const guardarSessao = ({ token, utilizador }) => {
  localStorage.setItem('token', token);
  guardarUtilizador(utilizador);
};

export const guardarUtilizador = (utilizador) => {
  localStorage.setItem('utilizador', JSON.stringify(utilizador));
};

export const obterToken = () => localStorage.getItem('token');

export const obterUtilizadorGuardado = () => {
  try {
    return JSON.parse(localStorage.getItem('utilizador'));
  } catch {
    return null;
  }
};

export const terminarSessao = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('utilizador');
};

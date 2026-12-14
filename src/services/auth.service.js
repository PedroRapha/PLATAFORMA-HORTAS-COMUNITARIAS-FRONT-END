// Centraliza os pedidos de autenticação à API através do Axios
// As páginas chamam estas funções sem configurar os pedidos diretamente.

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://plataforma-hortas-comunitarias.vercel.app',

  // Permite tratar os estados HTTP nas páginas através de { ok, status, corpo }.
  // Falhas de rede continuam a ser encaminhadas para o catch.
  validateStatus: () => true,
});

// Executa o pedido e uniformiza a resposta como { ok, status, corpo }.
export const pedido = async (caminho, opcoes = {}) => {
  const resposta = await api.request({
    ...opcoes,
    url: caminho,
  });

  return {
    ok: resposta.status >= 200 && resposta.status < 300,
    status: resposta.status,
    corpo:
      resposta.data !== null && typeof resposta.data === 'object'
        ? resposta.data
        : {},
  };
};

/* ---------- Pedidos à API ---------- */

export const registar = (dados) =>
  pedido('/auth/registo', { method: 'POST', data: dados });

export const login = (dados) =>
  pedido('/auth/login', { method: 'POST', data: dados });

export const pedirRecuperacao = (email) =>
  pedido('/auth/recuperar-palavra-passe', { method: 'POST', data: { email } });

export const redefinirPalavraPasse = (dados) =>
  pedido('/auth/redefinir-palavra-passe', { method: 'POST', data: dados });

// Rota protegida: envia o token no cabeçalho Authorization
export const obterPerfil = () =>
  pedido('/auth/perfil', { headers: { Authorization: `Bearer ${obterToken()}` } });

export const atualizarPerfil = (alteracoes) =>
  pedido('/auth/me', {
    method: 'PATCH', 
    data: alteracoes,
    headers: { Authorization: `Bearer ${obterToken()}` }
  })

  export const alterarPalavraPasse = (dados) =>
  pedido('/auth/me/palavra-passe', {
    method: 'PATCH',
    data: dados,
    headers: { Authorization: `Bearer ${obterToken()}` },
  });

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
  localStorage.removeItem('contextoSelecionado');
};

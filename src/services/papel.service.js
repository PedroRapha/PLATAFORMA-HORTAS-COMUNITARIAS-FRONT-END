// Centraliza os pedidos sobre os papéis à API através do Axios
// As páginas chamam estas funções sem configurar os pedidos diretamente.

import axios from 'axios';
import { obterToken } from './auth.service.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',

  // Permite tratar os estados HTTP nas páginas através de { ok, status, corpo }.
  // Falhas de rede continuam a ser encaminhadas para o catch.
  validateStatus: () => true,
});

// Executa o pedido e uniformiza a resposta como { ok, status, corpo }.
const pedido = async (caminho, opcoes = {}) => {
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

export const listarPapeis = () =>
  pedido('/auth/papeis-ativos', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${obterToken()}`,
    },
  });

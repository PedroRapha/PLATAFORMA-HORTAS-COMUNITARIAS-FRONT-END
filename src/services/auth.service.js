import { pedido } from './api.js';

// Estes pedidos são públicos e não precisam do token de uma sessão anterior.
export const registar = (dados) =>
    pedido('/auth/registo', {
        method: 'POST',
        data: dados,
        autenticado: false,
    });

export const login = (dados) =>
    pedido('/auth/login', {
        method: 'POST',
        data: dados,
        autenticado: false,
    });

export const pedirRecuperacao = (email) =>
    pedido('/auth/recuperar-palavra-passe', {
        method: 'POST',
        data: { email },
        autenticado: false,
    });

export const redefinirPalavraPasse = (dados) =>
    pedido('/auth/redefinir-palavra-passe', {
        method: 'POST',
        data: dados,
        autenticado: false,
    });

// Os pedidos autenticados recebem o cabeçalho no cliente partilhado.
export const obterPerfil = () =>
    pedido('/auth/perfil');

export const atualizarPerfil = (alteracoes) =>
    pedido('/auth/me', {
        method: 'PATCH',
        data: alteracoes,
    });

export const alterarPalavraPasse = (dados) =>
    pedido('/auth/me/palavra-passe', {
        method: 'PATCH',
        data: dados,
    });
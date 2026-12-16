import axios, { AxiosHeaders } from 'axios';

import { validarUrlApi } from '../config/api.js';
import { obterToken } from './sessao.js';

const api = axios.create({
    baseURL: validarUrlApi(import.meta.env.VITE_API_URL),

    // Preserva o contrato atual: os estados HTTP são tratados
    // pelas páginas; falhas de rede continuam a lançar erros.
    validateStatus: () => true,
});

// Centraliza o endereço da API, o envio do token e o formato das respostas.
// Os serviços indicam apenas o caminho, o método e os dados da operação.
// Erros HTTP são devolvidos à página; falhas de ligação seguem para o catch.
export async function pedido(
    caminho,
    { autenticado = true, ...opcoes } = {},
) {
    const headers = new AxiosHeaders(opcoes.headers);

    // Lê o token a cada pedido, para acompanhar login e logout.
    // Não o guarda nos defaults do Axios.
    const token = autenticado ? obterToken() : null;

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    } else {
        headers.delete('Authorization');
    }

    const resposta = await api.request({
        ...opcoes,
        url: caminho,
        headers,
    });

    return {
        ok: resposta.status >= 200 && resposta.status < 300,
        status: resposta.status,
        corpo:
            resposta.data !== null &&
                typeof resposta.data === 'object'
                ? resposta.data
                : {},
    };
}
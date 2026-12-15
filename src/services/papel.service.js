import { pedido } from './api.js';

export const listarPapeis = () =>
    pedido('/auth/papeis-ativos');
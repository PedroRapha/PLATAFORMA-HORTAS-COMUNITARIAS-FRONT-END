import process from 'node:process';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

import { validarUrlApi } from './src/config/api.js';

export default defineConfig(({ mode }) => {
    const ambiente = loadEnv(mode, process.cwd(), 'VITE_');

    // Uma configuração inválida interrompe o arranque ou o build,
    // com uma mensagem no terminal do programador.
    validarUrlApi(ambiente.VITE_API_URL);

    return {
        plugins: [
            react(),
            tailwindcss(),
        ],
    };
});
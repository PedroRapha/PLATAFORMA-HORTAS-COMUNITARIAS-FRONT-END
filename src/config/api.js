// Valida e normaliza o endereço base da API.
export function validarUrlApi(valor) {
    const endereco = typeof valor === 'string' ? valor.trim() : '';

    // Impede que a aplicação escolha silenciosamente um servidor
    if (!endereco) {
        throw new Error(
            'Defina VITE_API_URL antes de iniciar ou compilar o projeto.',
        );
    }

    let url;

    try {
        // Usa o analisador de URLs do JavaScript para interpretar o endereço.
        // Sem um endereço base como segundo argumento, exige uma URL absoluta.
        url = new URL(endereco);
    } catch {
        throw new Error('VITE_API_URL deve ser um endereço válido.');
    }

    // Uma URL pode ser válida e usar outro protocolo, como FTP.
    // O cliente da nossa API deve comunicar apenas por HTTP ou HTTPS.
    if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('VITE_API_URL deve usar HTTP ou HTTPS.');
    }

    // O endereço base identifica o servidor e pode incluir um caminho, como /api.
    // Credenciais, parâmetros de consulta e fragmentos não pertencem
    // à configuração do endereço base desta aplicação.
    if (url.username || url.password || url.search || url.hash) {
        throw new Error(
            'VITE_API_URL não deve incluir credenciais, parâmetros ou fragmentos.',
        );
    }

    // Devolve o endereço normalizado, sem barras no final.
    // A expressão regular remove uma ou mais barras apenas no fim da string.
    return url.href.replace(/\/+$/, '');
}
# Colheita Ativa — Front-end

Aplicação React com Vite para a plataforma de gestão de hortas comunitárias. O backend é um projeto separado e deve estar disponível no endereço configurado no front-end.

## Preparar o ambiente local

1. Instalar uma versão de Node.js compatível com o Vite instalado e o npm.
2. Instalar as dependências:

   ```bash
   npm install
   ```

3. Copiar o ficheiro de exemplo para a configuração local:

   ```bash
   cp .env.example .env.local
   ```

4. Ajustar o endereço do backend em `.env.local`:

   ```env
   VITE_API_URL=http://localhost:3000
   ```

   O endereço deve usar HTTP ou HTTPS. Pode incluir um prefixo, como `/api`, se o backend estiver publicado nesse caminho. Não deve conter credenciais, parâmetros de consulta ou fragmentos.

5. Arrancar o backend, seguindo as instruções do respetivo projeto. Depois, iniciar o front-end:

   ```bash
   npm run dev
   ```

6. Abrir o endereço apresentado pelo Vite no terminal. Reiniciar o Vite sempre que alterar os ficheiros de ambiente.

O endereço local acima é um exemplo de configuração, não um destino alternativo incorporado no código. Todos os pedidos ao backend usam `VITE_API_URL`.

## Organização dos pedidos e da sessão

- `src/config/api.js`: valida e normaliza o endereço da API. A configuração do Vite também usa esta validação para interromper o arranque ou o build quando a variável está ausente ou inválida.
- `src/services/api.js`: contém o único cliente Axios e a função `pedido`, que devolve `{ ok, status, corpo }`. Os estados HTTP são tratados pelas páginas; falhas de rede continuam a lançar erros.
- `src/services/sessao.js`: concentra o armazenamento e a leitura da sessão no browser.
- Os restantes serviços definem os caminhos dos endpoints, os parâmetros e os dados de cada operação, reutilizando `pedido`.

Por defeito, `pedido` consulta o token atual e envia-o no cabeçalho `Authorization`, quando existe. Pedidos públicos, como login e recuperação de palavra-passe, usam `autenticado: false`. Os uploads diretos para o Cloudinary mantêm pedidos separados e não recebem o token da API da plataforma.

## Verificações antes de publicar

```bash
npx eslint src/config/api.js src/services vite.config.js
npm run build
```

O primeiro comando verifica os ficheiros da configuração e dos serviços à procura de problemas de código. O segundo valida a configuração e gera a versão de produção em `dist`. Nenhum destes comandos publica a aplicação nem substitui os testes funcionais.

Para consultar localmente a versão compilada:

```bash
npm run preview
```

Confirmar login, atualização da página, carregamento e troca de perfil, logout seguido de novo login, apresentação dos erros HTTP e uploads. No separador Network do navegador, confirmar que os pedidos ao backend usam todos o endereço configurado.

## Publicação na Vercel

1. Configurar `VITE_API_URL` nas variáveis de ambiente do projeto do front-end, com o endereço do backend publicado.
2. Definir a variável nos ambientes usados pelo projeto, incluindo Production e Preview quando aplicável.
3. Executar um novo build/deploy depois de alterar essa configuração. O Vite incorpora as variáveis no build; não basta alterar a variável após a compilação.
4. No backend, configurar `CORS_ORIGIN` para permitir a origem do front-end correspondente.
5. Repetir os testes de login, carregamento dos perfis e troca de perfil no ambiente publicado.

As variáveis com prefixo `VITE_` ficam acessíveis no código enviado ao browser. Não colocar nelas palavras-passe, segredos JWT ou chaves privadas.

O ficheiro `vercel.json` encaminha as rotas do front-end para `index.html`, permitindo abrir diretamente e atualizar páginas internas da aplicação.

## Ficheiros de ambiente e Git

- `.env.example`: exemplo versionado, sem segredos, para documentar a configuração necessária.
- `.env.local`: configuração de cada computador, ignorada pelo Git.
- `.env`: também ignorado pelo Git neste projeto.

Não adicionar os ficheiros locais de ambiente ao commit. As variáveis da Vercel são configuradas no respetivo projeto.

// Acesso ao armazenamento local, sem pedidos HTTP.
// api.js pode ler o token sem depender do serviço de autenticação,
// que, por sua vez, utiliza a API.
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
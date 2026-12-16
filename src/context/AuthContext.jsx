import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { obterPerfil } from '../services/auth.service.js';

import {
  obterToken,
  obterUtilizadorGuardado,
  guardarSessao,
  guardarUtilizador,
  terminarSessao as limparSessaoGuardada,
} from '../services/sessao.js';

const AuthContext = createContext(null);

//Mantém a sessão partilhada pelso componentes da aplicação
export function AuthProvider({ children }) {
  const navigate = useNavigate();

  // Os dados locais reconstroem a apresentação após um refresh.
  // A consulta ao perfil confirma a sessão no servidor; ter dados
  // no localStorage não prova que o token ainda é válido.
  const [utilizador, setUtilizador] = useState(obterUtilizadorGuardado);
  const [token, setToken] = useState(obterToken);

  const [aValidarSessao, setAValidarSessao] = useState(true);

  //recebe os resultados do login e sincroniza o armazenamento
  function iniciarSessao(dadosUtilizador, dadosToken) {
    guardarSessao({ utilizador: dadosUtilizador, token: dadosToken });

    setUtilizador(dadosUtilizador);
    setToken(dadosToken);
  }

  function atualizarUtilizador(utilizadorAtualizado) {
    setUtilizador(utilizadorAtualizado);
    guardarUtilizador(utilizadorAtualizado);
  }

  //o useCallback() seve para que a função não seja recriada a cada renderização
  const limparSessao = useCallback(() => {
    limparSessaoGuardada();

    setUtilizador(null);
    setToken(null);
  }, []);

  //Executa o logout local e encaminha para a página de login
  const terminarSessao = useCallback(() => {
    limparSessao();
    navigate('/login', { replace: true });
  }, [limparSessao, navigate]);

  //confirma o perfil ao recuperar uma sessão (como num refresh) ou quando o token muda
  useEffect(() => {
    let aceitarResultado = true;

    if (!token) {
      setAValidarSessao(false);
      return;
    }

    setAValidarSessao(true);

    async function validarSessao() {
      try {
        const { ok, status, corpo } = await obterPerfil();

        if (!aceitarResultado) return;

        if (ok) {
          const perfil = corpo.dados.utilizador;

          setUtilizador(perfil);
          guardarUtilizador(perfil);
        } else if (status === 401) {
          limparSessao();
        }
      } catch {
        // Se a consulta falhar, mantém os dados locais.
      } finally {
        if (aceitarResultado) setAValidarSessao(false);
      }
    }

    validarSessao();

    // Ignora o resultado se o efeito já tiver sido limpo.
    return () => {
      aceitarResultado = false;
    };
  }, [token, limparSessao]);

  //O estado e as ações são da sessão são disponibilizados aos descendentes
  return (
    <AuthContext.Provider value={{ utilizador, token, aValidarSessao, iniciarSessao, atualizarUtilizador, terminarSessao }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (contexto === null) {
    throw new Error('useAuth() deve ser usado dentro de um AuthProvider');
  }

  return contexto;
}
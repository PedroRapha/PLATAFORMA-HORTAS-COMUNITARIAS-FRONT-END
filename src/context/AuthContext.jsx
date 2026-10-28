import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { obterToken, obterUtilizadorGuardado, obterPerfil, guardarSessao, guardarUtilizador, terminarSessao as limparSessaoGuardada } from '../services/auth.service.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [utilizador, setUtilizador] = useState(obterUtilizadorGuardado);
  const [token, setToken] = useState(obterToken);
  const [aValidarSessao, setAValidarSessao] = useState(true);

  function iniciarSessao(dadosUtilizador, dadosToken) {
    guardarSessao({ utilizador: dadosUtilizador, token: dadosToken });

    setUtilizador(dadosUtilizador);
    setToken(dadosToken);
  }

  function atualizarUtilizador(utilizadorAtualizado) {
  setUtilizador(utilizadorAtualizado);
  guardarUtilizador(utilizadorAtualizado); // do auth.service.js
}

  //o useCallback() seve para que a função não seja recriada a cada renderização
  const limparSessao = useCallback(() => {
    limparSessaoGuardada();

    setUtilizador(null);
    setToken(null);
  }, []);

  const terminarSessao = useCallback(() => {
    limparSessao();
    navigate('/login', { replace: true });
  }, [limparSessao,navigate]);

  useEffect(() => {
    let ativo = true;

    if (!token) {
      setAValidarSessao(false);
      return;
    }

    setAValidarSessao(true);

    async function validarSessao() {
      try {
        const { ok, status, corpo } = await obterPerfil();

        if (!ativo) return;

        if (ok) {
          const perfil = corpo.dados.utilizador;

          setUtilizador(perfil);
          guardarUtilizador(perfil);
        } else if (status === 401) {
          limparSessao();
        }
      } catch {
        // Se a API estiver inacessível, mantém os dados locais.
      } finally {
        if (ativo) setAValidarSessao(false);
      }
    }

    validarSessao();

    // Ignora o resultado se o efeito já tiver sido limpo.
    return () => {
      ativo = false;
    };
  }, [token, limparSessao]);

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
// src/hooks/useSessao.js
// Dá às páginas privadas os dados do utilizador e a função para sair.
// Mostra logo os dados guardados no login e confirma-os na API (GET /auth/perfil).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  obterPerfil,
  obterUtilizadorGuardado,
  guardarUtilizador,
  terminarSessao,
} from '../services/auth.service.js';

export default function useSessao() {
  const navigate = useNavigate();
  const [utilizador, setUtilizador] = useState(obterUtilizadorGuardado);

  useEffect(() => {
    let ativo = true; // evita atualizar o estado se a página já tiver sido fechada

    obterPerfil()
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;

        if (ok) {
          setUtilizador(corpo.dados.utilizador);
          guardarUtilizador(corpo.dados.utilizador);
        } else if (status === 401) {
          // Token expirado ou inválido: volta ao login
          //terminarSessao();
          //navigate('/login', { replace: true });
        }
      })
      .catch(() => {
        // Sem ligação ao servidor: mantém os dados guardados
      });

    return () => {
      ativo = false;
    };
  }, [navigate]);

  const sair = () => {
    terminarSessao();
    navigate('/login', { replace: true });
  };

  return { utilizador, sair };
}

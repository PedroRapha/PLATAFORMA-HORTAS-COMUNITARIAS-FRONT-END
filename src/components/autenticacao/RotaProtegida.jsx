// src/components/RotaProtegida.jsx
// Só mostra a página se existir um token; caso contrário, envia para o login.
// A validade do token é confirmada pela API no useSessao.
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RotaProtegida({ children }) {
  const { token, aValidarSessao } = useAuth();

  if (aValidarSessao) {
    return <p className="text-center text-sm text-secundario">A validar sessão...</p>;
  }
  return token
    ? children
    : <Navigate to="/login" replace />
}

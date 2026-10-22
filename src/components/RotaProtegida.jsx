// src/components/RotaProtegida.jsx
// Só mostra a página se existir um token; caso contrário, envia para o login.
// A validade do token é confirmada pela API no useSessao.
import { Navigate } from 'react-router-dom';
import { obterToken } from '../services/auth.service.js';

export default function RotaProtegida({ children }) {
  return obterToken() ? children : <Navigate to="/login" replace />;
}

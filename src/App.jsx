// Todas as rotas do front-end num só sítio.
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Registo from "./pages/Registo.jsx";
import RecuperarPalavraPasse from "./pages/RecuperarPalavraPasse.jsx";
import RedefinirPalavraPasse from "./pages/RedefinirPalavraPasse.jsx";
import PaginaInicial from "./pages/PaginaInicial.jsx";
import RotaProtegida from "./components/RotaProtegida.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { PapelProvider } from "./context/PapelContext.jsx";
import Conta from "./pages/Conta.jsx";
import Hortas from "./pages/Hortas.jsx";
import NovaHorta from "./pages/NovaHorta.jsx";
import DetalheHorta from "./pages/DetalheHorta.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PapelProvider>
          <Routes>
            {/* Sem sessão */}
            <Route path="/login" element={<Login />} />
            <Route path="/registo" element={<Registo />} />
            <Route
              path="/recuperar-palavra-passe"
              element={<RecuperarPalavraPasse />}
            />
            <Route
              path="/redefinir-palavra-passe"
              element={<RedefinirPalavraPasse />}
            />

            {/* Com sessão */}
            <Route
              path="/painel"
              element={
                <RotaProtegida>
                  <PaginaInicial />
                </RotaProtegida>
              }
            />

            <Route
              path="/conta"
              element={
                <RotaProtegida>
                  <Conta />
                </RotaProtegida>
              }
            />
            <Route
              path="/hortas"
              element={
                <RotaProtegida>
                  <Hortas />
                </RotaProtegida>
              }
            />
            <Route
              path="/hortas/nova"
              element={
                <RotaProtegida>
                  <NovaHorta />
                </RotaProtegida>
              }
            />
            <Route
              path="/hortas/:idHorta"
              element={
                <RotaProtegida>
                  <DetalheHorta />
                </RotaProtegida>
              }
            />

            {/* "/" e endereços desconhecidos vão para o painel (ou para o login, se não houver sessão) */}
            <Route path="*" element={<Navigate to="/painel" replace />} />
          </Routes>
        </PapelProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

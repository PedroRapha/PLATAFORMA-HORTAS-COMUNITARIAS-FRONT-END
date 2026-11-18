// Todas as rotas do front-end num só sítio.
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Registo from "./pages/Registo.jsx";
import RecuperarPalavraPasse from "./pages/RecuperarPalavraPasse.jsx";
import RedefinirPalavraPasse from "./pages/RedefinirPalavraPasse.jsx";
import PaginaInicial from "./pages/PaginaInicial.jsx";
import RotaProtegida from "./components/autenticacao/RotaProtegida.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { PapelProvider } from "./context/PapelContext.jsx";
import Conta from "./pages/Conta.jsx";
import Hortas from "./pages/Hortas.jsx";
import NovaHorta from "./pages/NovaHorta.jsx";
import DetalheHorta from "./pages/DetalheHorta.jsx";
import TalhoesHorta from "./pages/TalhoesHorta.jsx";
import NovoTalhao from "./pages/NovoTalhao.jsx";
import DetalheTalhao from "./pages/DetalhesTalhao.jsx";
import EditarTalhao from "./pages/EditarTalhao.jsx";
import DetalheCandidatura from "./pages/DetalheCandidatura.jsx";
import MinhasCandidaturas from "./pages/MinhasCandidaturas.jsx";
import SubmeterCandidatura from "./pages/SubmeterCandidatura.jsx";
import MeusTalhoes from "./pages/MeusTalhoes.jsx";
import CandidaturasHorta from "./pages/CandidaturasHorta.jsx";
import AvaliarCandidatura from "./pages/AvaliarCandidatura.jsx";
import DetalheAtribuicao from "./pages/DetalheAtribuicao.jsx";
import RegulamentoHorta from "./pages/regulamentoHorta.jsx";
import ParticipantesHorta from "./pages/ParticipantesHorta.jsx";
import CategoriasRecursos from "./pages/CategoriasRecursos.jsx";
import ZonasRecursosHorta from "./pages/ZonasRecursosHorta.jsx";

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

            <Route
              path="/hortas/:idHorta/talhoes"
              element={
                <RotaProtegida>
                  <TalhoesHorta />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/novo"
              element={
                <RotaProtegida>
                  <NovoTalhao />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao"
              element={
                <RotaProtegida>
                  <DetalheTalhao />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao/editar"
              element={
                <RotaProtegida>
                  <EditarTalhao />
                </RotaProtegida>
              }
            />

            <Route
              path="/candidaturas"
              element={
                <RotaProtegida>
                  <MinhasCandidaturas />
                </RotaProtegida>
              }
            />
            <Route
              path="/candidaturas/nova"
              element={
                <RotaProtegida>
                  <SubmeterCandidatura />
                </RotaProtegida>
              }
            />
            <Route
              path="/candidaturas/gestao/:idCandidatura"
              element={
                <RotaProtegida>
                  <DetalheCandidatura emGestao />
                </RotaProtegida>
              }
            />
            <Route
              path="/candidaturas/:idCandidatura"
              element={
                <RotaProtegida>
                  <DetalheCandidatura />
                </RotaProtegida>
              }
            />
            <Route
              path="/meus-talhoes"
              element={
                <RotaProtegida>
                  <MeusTalhoes />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/candidaturas"
              element={
                <RotaProtegida>
                  <CandidaturasHorta />
                </RotaProtegida>
              }
            />
            <Route
              path="/hortas/:idHorta/candidaturas/:idCandidatura"
              element={
                <RotaProtegida>
                  <AvaliarCandidatura />
                </RotaProtegida>
              }
            />
            <Route
              path="/atribuicoes/:idAtribuicao"
              element={
                <RotaProtegida>
                  <DetalheAtribuicao />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/regulamento"
              element={
                <RotaProtegida>
                  <RegulamentoHorta />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/participantes"
              element={<ParticipantesHorta />}
            />

            <Route
              path="/hortas/:idHorta/zonas-recursos"
              element={<ZonasRecursosHorta />}
            />
            <Route
              path="/categorias-recursos"
              element={<CategoriasRecursos />}
            />

            {/* "/" e endereços desconhecidos vão para o painel (ou para o login, se não houver sessão) */}
            <Route path="*" element={<Navigate to="/painel" replace />} />
          </Routes>
        </PapelProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Todas as rotas do front-end num só sítio.

//imports técnicos
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// imports de autenticação e contexto
import { AuthProvider } from "./context/AuthContext.jsx";
import { PapelProvider } from "./context/PapelContext.jsx";
import RotaProtegida from "./components/autenticacao/RotaProtegida.jsx";
import Login from "./pages/Login.jsx";
import Registo from "./pages/Registo.jsx";
import RecuperarPalavraPasse from "./pages/RecuperarPalavraPasse.jsx";
import RedefinirPalavraPasse from "./pages/RedefinirPalavraPasse.jsx";
import Conta from "./pages/Conta.jsx";

// imports do painel
import Painel from "./pages/Painel.jsx";

// imports de hortas, talhões e canteiros
import Hortas from "./pages/Hortas.jsx";
import NovaHorta from "./pages/NovaHorta.jsx";
import DetalheHorta from "./pages/DetalheHorta.jsx";
import TalhoesHorta from "./pages/TalhoesHorta.jsx";
import NovoTalhao from "./pages/NovoTalhao.jsx";
import DetalheTalhao from "./pages/DetalhesTalhao.jsx";
import EditarTalhao from "./pages/EditarTalhao.jsx";
import MinhasAtribuicoes from "./pages/MinhasAtribuicoes.jsx";
import FormularioCanteiro from "./pages/FormularioCanteiro.jsx";
import DetalhePlantacao from "./pages/DetalhePlantacao.jsx";
import FormularioPlantacao from "./pages/FormularioPlantacao.jsx";
import DetalheTarefa from "./pages/DetalheTarefa.jsx";
import PaginaFormularioTarefa from "./pages/PaginaFormularioTarefa.jsx";
import TarefasHorta from './pages/TarefasHorta.jsx';

//imports de participação nas hortas e plataforma
import ParticipantesHorta from "./pages/ParticipantesHorta.jsx";
import MinhasCandidaturas from "./pages/MinhasCandidaturas.jsx";
import SubmeterCandidatura from "./pages/SubmeterCandidatura.jsx";
import DetalheCandidatura from "./pages/DetalheCandidatura.jsx";
import CandidaturasHorta from "./pages/CandidaturasHorta.jsx";
import AvaliarCandidatura from "./pages/AvaliarCandidatura.jsx";
import DetalheAtribuicao from "./pages/DetalheAtribuicao.jsx";

//import de regulamentos das hortas
import RegulamentoHorta from "./pages/regulamentoHorta.jsx";

//imports das páginas de zonas comuns e recursos
import CategoriasRecursos from "./pages/CategoriasRecursos.jsx";
import ZonasRecursosHorta from "./pages/ZonasRecursosHorta.jsx";

//imports das páginas de reserva de recursos
import MinhasReservas from "./pages/MinhasReservas.jsx";
import DetalheReserva from "./pages/DetalheReserva.jsx";
import ReservasHorta from "./pages/ReservasHorta.jsx";
import NovaReserva from "./pages/NovaReserva.jsx";

//import da página de notificações
import Notificacoes from "./pages/Notificacoes.jsx";

//imports das páginas de ocorrências
import MinhasOcorrencias from "./pages/MinhasOcorrencias.jsx";
import DetalheOcorrencia from "./pages/DetalheOcorrencia.jsx";
import ComunicarOcorrencia from "./pages/ComunicarOcorrencia.jsx";
import OcorrenciasHorta from "./pages/OcorrenciasHorta.jsx";
import PaginaInicial from "./pages/PaginaInicial.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PapelProvider>
          <Routes>
            {/* ----------------- Página inicial ------------------*/}
            <Route path="/" element={<PaginaInicial />} />

            {/* -------- Autenticação - acesso sem sessão -------- */}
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

            {/* ---------------- Conta ---------------- */}
            <Route
              path="/conta"
              element={
                <RotaProtegida>
                  <Conta />
                </RotaProtegida>
              }
            />

            <Route
              path="/painel"
              element={
                <RotaProtegida>
                  <Painel />
                </RotaProtegida>
              }
            />

            {/* ---------------- Hortas ---------------- */}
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

            {/* ---------------- Talhões ---------------- */}
            <Route
              path="/minhas-atribuicoes"
              element={
                <RotaProtegida>
                  <MinhasAtribuicoes />
                </RotaProtegida>
              }
            />

            {/*Para evitar ser redirecionado para a rota antiga:*/}
            <Route
              path="/meus-talhoes"
              element={<Navigate to="/minhas-atribuicoes" replace />}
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

            {/* ---------------- Canteiros ---------------- */}
            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao/canteiros/novo"
              element={
                <RotaProtegida>
                  <FormularioCanteiro />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao/canteiros/:idCanteiro/editar"
              element={
                <RotaProtegida>
                  <FormularioCanteiro />
                </RotaProtegida>
              }
            />

            <Route
              path="/plantacoes/:idPlantacao"
              element={
                <RotaProtegida>
                  <DetalhePlantacao />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao/canteiros/:idCanteiro/plantacoes/nova"
              element={
                <RotaProtegida>
                  <FormularioPlantacao />
                </RotaProtegida>
              }
            />

            <Route
              path="/plantacoes/:idPlantacao/editar"
              element={
                <RotaProtegida>
                  <FormularioPlantacao />
                </RotaProtegida>
              }
            />

            {/* ---------------- Participantes ---------------- */}
            <Route
              path="/hortas/:idHorta/participantes"
              element={<ParticipantesHorta />}
            />

            {/* ---------------- Candidaturas ---------------- */}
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

            {/* ---------------- Atribuições ---------------- */}
            <Route
              path="/atribuicoes/:idAtribuicao"
              element={
                <RotaProtegida>
                  <DetalheAtribuicao />
                </RotaProtegida>
              }
            />

            {/* ---------- Regulamentos das Hortas ---------- */}
            <Route
              path="/hortas/:idHorta/regulamento"
              element={
                <RotaProtegida>
                  <RegulamentoHorta />
                </RotaProtegida>
              }
            />

            {/* ---------- Zonas comuns e recursos ---------- */}
            <Route
              path="/hortas/:idHorta/zonas-recursos"
              element={<ZonasRecursosHorta />}
            />
            <Route
              path="/categorias-recursos"
              element={<CategoriasRecursos />}
            />

            {/* -------------- Reserva de Recursos --------------*/}
            <Route
              path="/hortas/:idHorta/reservas/nova"
              element={<NovaReserva />}
            />
            <Route
              path="/hortas/:idHorta/reservas"
              element={<ReservasHorta />}
            />
            <Route path="/reservas" element={<MinhasReservas />} />

            <Route path="/reservas/:idReserva" element={<DetalheReserva />} />

            {/* --------------------- Notificação ------------------------ */}
            <Route path="/notificacoes" element={<Notificacoes />} />

            {/* ----------------------- Ocorrência ----------------------- */}
            <Route path="/ocorrencias" element={<MinhasOcorrencias />} />

            <Route
              path="/ocorrencias/:idOcorrencia"
              element={<DetalheOcorrencia />}
            />
            <Route
              path="/ocorrencias/:idOcorrencia/editar"
              element={<ComunicarOcorrencia />}
            />
            <Route
              path="/hortas/:idHorta/ocorrencias/nova"
              element={<ComunicarOcorrencia />}
            />
            <Route
              path="/hortas/:idHorta/ocorrencias"
              element={<OcorrenciasHorta />}
            />

            {/* ---------------- Tarefas ---------------- */}
            <Route
              path="/tarefas/:idTarefa"
              element={
                <RotaProtegida>
                  <DetalheTarefa />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/talhoes/:idTalhao/tarefas/nova"
              element={
                <RotaProtegida>
                  <PaginaFormularioTarefa />
                </RotaProtegida>
              }
            />

            <Route
              path="/tarefas/:idTarefa/editar"
              element={
                <RotaProtegida>
                  <PaginaFormularioTarefa />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/tarefas"
              element={
                <RotaProtegida>
                  <TarefasHorta />
                </RotaProtegida>
              }
            />

            <Route
              path="/hortas/:idHorta/tarefas/nova"
              element={
                <RotaProtegida>
                  <PaginaFormularioTarefa />
                </RotaProtegida>
              }
            />

            {/* "/" e endereços desconhecidos vão para o painel (ou para o login, se não houver sessão) */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PapelProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

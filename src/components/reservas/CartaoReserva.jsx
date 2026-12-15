// src/components/reservas/CartaoReserva.jsx
// Uma reserva numa lista. Serve às "Minhas reservas" e à lista do Gestor:
//   modo "minhas" → mostra a horta · modo "gestor" → mostra quem reservou
// NOVO: no modo "gestor", os botões "Registar levantamento" e "Registar devolução" (RF066, RF067);
// nos dois modos, o atraso e os pontos descontados (RF068).
import { Link } from "react-router-dom";
import IconeDaCategoria from "../zonasRecursos/IconeDaCategoria.jsx";
import { BotaoAcao } from "../zonasRecursos/CartaoZona.jsx";
import { IconeFechar } from "../zonasRecursos/IconesEspacos.jsx";
import SituacaoReserva from "./SituacaoReserva.jsx";
import {
  IconeEntrega,
  IconeHorta,
  IconePessoa,
  IconeRecolha,
  IconeRelogio,
  IconeSeta,
} from "./IconesReservas.jsx";
import {
  formatarPeriodo,
  duracaoTexto,
  tempoAte,
  textoMinutos,
} from "./formatosReserva.js";

// Quantos recursos se mostram no cartão; os restantes ficam em "+N"
const VISIVEIS = 3;

export default function CartaoReserva({
  reserva,
  modo = "minhas",
  aoCancelar,
  aoLevantar,
  aoDevolver,
}) {
  const podeCancelar =
    modo === "gestor" ? reserva.podeCancelarComoGestor : reserva.podeCancelar;
  const terminada = ["DEVOLVIDA", "CANCELADA", "NAO_LEVANTADA"].includes(
    reserva.situacao,
  );
  const resto = reserva.itens.length - VISIVEIS;
  // NOVO: os botões do Gestor
  const podeLevantar = modo === "gestor" && reserva.podeRegistarLevantamento;
  const podeDevolver = modo === "gestor" && reserva.podeRegistarDevolucao;

  return (
    <article
      aria-label={`Reserva ${reserva.referencia}`}
      className={`flex h-full flex-col rounded-cartao border p-4 ${reserva.situacao === "EM_ATRASO" ? "border-erro/50" : "border-contorno"} transition-shadow hover:shadow-md sm:p-5 ${terminada ? "bg-fundo" : "bg-superficie"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-apoio font-semibold tracking-wide text-secundario">
          {reserva.referencia}
        </p>
        <SituacaoReserva situacao={reserva.situacao} />
      </div>

      {/* O período em destaque: é o que se procura primeiro */}
      <h3
        className={`mt-2 font-semibold leading-snug ${terminada ? "text-secundario" : ""}`}
      >
        {formatarPeriodo(reserva.dataInicio, reserva.dataFim)}
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-apoio text-secundario">
        <IconeRelogio className="h-3.5 w-3.5" />
        {duracaoTexto(reserva.dataInicio, reserva.dataFim)}
        {/* Nas agendadas, quanto falta (ajuda a não esquecer) */}
        {reserva.situacao === "AGENDADA" && (
          <span className="font-semibold text-principal">
            · começa {tempoAte(reserva.dataInicio)}
          </span>
        )}
      </p>

      {/* NOVO: o atraso (a contar, ou o que houve) e os pontos que custou */}
      <AtrasoEPontos reserva={reserva} />

      <p className="mt-2 flex items-center gap-1.5 text-sm text-secundario">
        {modo === "gestor" ? (
          <>
            <IconePessoa className="h-4 w-4" />
            <span className="truncate font-semibold text-texto">
              {reserva.utilizador?.nomeCompleto}
            </span>
          </>
        ) : (
          <>
            <IconeHorta className="h-4 w-4" />
            <span className="truncate">{reserva.horta?.nome}</span>
          </>
        )}
      </p>

      {/* Os recursos, em etiquetas: "2× Enxada" */}
      <ul
        className="mt-3 flex flex-wrap gap-1.5"
        aria-label="Recursos reservados"
      >
        {reserva.itens.slice(0, VISIVEIS).map((item) => (
          <li
            key={item.idRecurso}
            className="inline-flex items-center gap-1.5 rounded-full border border-contorno bg-superficie py-0.5 pl-0.5 pr-2.5 text-apoio"
          >
            <IconeDaCategoria categoria={item.categoria} tamanho="sm" />
            {/* NOVO: depois do levantamento, "2/3×" se levou menos do que reservou */}
            <strong className="font-semibold tabular-nums">
              {item.quantidadeLevantada != null &&
              item.quantidadeLevantada !== item.quantidade
                ? `${item.quantidadeLevantada}/${item.quantidade}`
                : item.quantidade}
              ×
            </strong>{" "}
            {item.nome}
          </li>
        ))}
        {resto > 0 && (
          <li className="rounded-full bg-fundo px-2.5 py-1 text-apoio text-secundario">
            +{resto}
          </li>
        )}
      </ul>

      {/* O motivo de um cancelamento (RF065), para quem foi cancelado perceber porquê */}
      {reserva.situacao === "CANCELADA" && reserva.motivo && (
        <p className="mt-3 text-sm text-secundario">Motivo: {reserva.motivo}</p>
      )}

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-contorno pt-3">
          <Link
            to={`/reservas/${reserva.id}`}
            className="group inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-principal"
          >
            Ver detalhe
            <IconeSeta className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
          <div className="flex flex-wrap items-center gap-1">
            {podeCancelar && (
              <BotaoAcao
                Icone={IconeFechar}
                texto="Cancelar"
                perigo
                aoClicar={() => aoCancelar(reserva)}
              />
            )}
            {/* NOVO: a ação principal do momento, em destaque */}
            {podeLevantar && (
              <BotaoAcao
                Icone={IconeEntrega}
                texto="Levantamento"
                destaque
                aoClicar={() => aoLevantar(reserva)}
              />
            )}
            {podeDevolver && (
              <BotaoAcao
                Icone={IconeRecolha}
                texto="Devolução"
                destaque
                aoClicar={() => aoDevolver(reserva)}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

// NOVO: uma linha com o atraso e os pontos, só quando há alguma coisa a dizer
export function AtrasoEPontos({ reserva, className = "mt-2" }) {
  const { situacao, atrasoMinutos = 0, penalizacao = 0 } = reserva;
  // Com o saldo já a 0, a penalização é 0: nesse caso não se mostra "−0 pontos"
  const pontos =
    penalizacao > 0
      ? ` · −${penalizacao} ${penalizacao === 1 ? "ponto" : "pontos"}`
      : "";
  let texto = null;
  if (situacao === "EM_ATRASO")
    texto = `Atrasada há ${textoMinutos(atrasoMinutos)}: −1 ponto por minuto ao devolver`;
  else if (situacao === "DEVOLVIDA" && atrasoMinutos > 0)
    texto = `Devolvida com ${textoMinutos(atrasoMinutos)} de atraso${pontos}`;
  else if (situacao === "NAO_LEVANTADA") texto = `Não levantada${pontos}`;
  if (!texto) return null;
  return (
    <p
      className={`${className} rounded-controle bg-erro-fundo px-2.5 py-1.5 text-apoio font-semibold text-erro`}
    >
      {texto}
    </p>
  );
}

import { useState } from 'react';
import { classesInput } from '../gerais/CamposFormulario.jsx';
import { BotaoEnviar } from '../zonasRecursos/JanelaModal.jsx';
import CalendarioIntervalo from '../gerais/CalendarioIntervalo.jsx';
import { IconeRelogio } from './IconesReservas.jsx';
import { LIMITES, diaDaqui, duracaoTexto, formatarDia, validarPeriodo } from './formatosReserva.js';

// Atalhos para os horários mais comuns
const ATALHOS = [
  { texto: 'Manhã', de: '09:00', ate: '13:00' },
  { texto: 'Tarde', de: '14:00', ate: '18:00' },
  { texto: 'Dia inteiro', de: '09:00', ate: '18:00' },
];

// "2026-11-26" + 7 dias → "2026-12-03" (contas em UTC, para não haver surpresas com a mudança de hora)
const somarDias = (dia, dias) => {
  const data = new Date(`${dia}T00:00:00.000Z`);
  data.setUTCDate(data.getUTCDate() + dias);
  return data.toISOString().slice(0, 10);
};

// periodo: { dataInicio, horaInicio, dataFim, horaFim }
export default function PassoPeriodo({ periodo, aoMudar, aoContinuar, errosApi = {} }) {
  const [erros, setErros] = useState({});
  const [aEnviar, setAEnviar] = useState(false);

  const hoje = diaDaqui(0);

  const aEscolherFim = Boolean(periodo.dataInicio && !periodo.dataFim);
  const fimDepoisDoInicio = Boolean(periodo.horaInicio && periodo.horaFim && periodo.horaFim > periodo.horaInicio);
  const diasAteAoFim = LIMITES.DURACAO_MAXIMA_DIAS - (fimDepoisDoInicio ? 1 : 0);
  const dataMaxima = aEscolherFim
    ? somarDias(periodo.dataInicio, diasAteAoFim)
    : diaDaqui(LIMITES.ANTECEDENCIA_MAXIMA_DIAS);

  const mudar = (alteracoes) => {
    aoMudar({ ...periodo, ...alteracoes });
    setErros({});
  };

  // O calendário avisa com (primeiro dia, último dia). Enquanto só há o primeiro, o último vem "".
  const escolherDias = (dataInicio, dataFim) => mudar({ dataInicio, dataFim });

  // Um atalho preenche as horas. Sem dias escolhidos, usa amanhã; só com o primeiro, a reserva fica nesse dia.
  const aplicarAtalho = ({ de, ate }) => {
    const inicio = periodo.dataInicio || diaDaqui(1);
    const fim = periodo.dataFim || inicio;
    mudar({ dataInicio: inicio, dataFim: fim, horaInicio: de, horaFim: ate });
  };

  const continuar = async () => {
    const encontrados = validarPeriodo(periodo);
    if (Object.keys(encontrados).length) return setErros(encontrados);
    setAEnviar(true);
    try {
      await aoContinuar(periodo);
    } finally {
      setAEnviar(false);
    }
  };

  const todos = { ...errosApi, ...erros };
  // As mensagens a mostrar, sem repetir (o início e o fim podem ter a mesma)
  const mensagens = [...new Set([todos.inicio, todos.fim].filter(Boolean))];
  const completo = periodo.dataInicio && periodo.horaInicio && periodo.dataFim && periodo.horaFim;
  const semErros = completo && Object.keys(validarPeriodo(periodo)).length === 0;
  const atalhoAtivo = ATALHOS.find((a) => periodo.horaInicio === a.de && periodo.horaFim === a.ate);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        continuar();
      }}
      className="cartao"
    >
      <h2 className="titulo-seccao">Período da reserva</h2>
      <p className="mt-1 text-sm text-secundario">Todos os recursos terão este mesmo intervalo.</p>

      {/* Calendário à esquerda, horas à direita; no telemóvel, um por baixo do outro */}
      <div className="mt-5 grid gap-6 md:grid-cols-[auto_1fr]">
        {/* ---------- Os dias ---------- */}
        <div>
          <CalendarioIntervalo
            inicio={periodo.dataInicio}
            fim={periodo.dataFim}
            hoje={hoje}
            dataMinima={hoje}
            dataMaxima={dataMaxima}
            legenda="Dias"
            nomePeriodo="reserva"
            desativado={aEnviar}
            aoSelecionar={escolherDias}
          />
          <p className="mt-1 max-w-sm text-apoio text-secundario">
            Para um só dia, clique duas vezes no mesmo dia.
            {aEscolherFim && ` ${fimDepoisDoInicio ? 'Com estas horas, o' : 'O'} último dia pode ir até ${formatarDia(dataMaxima)}.`}
          </p>
        </div>

        {/* ---------- As horas ---------- */}
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Horas</legend>

            {/* Atalhos: um clique preenche as horas */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Horários rápidos">
              {ATALHOS.map((a) => (
                <button
                  key={a.texto}
                  type="button"
                  onClick={() => aplicarAtalho(a)}
                  aria-pressed={atalhoAtivo === a}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    atalhoAtivo === a ? 'border-principal bg-suave font-semibold text-principal' : 'border-contorno text-secundario hover:border-principal hover:text-principal'
                  }`}
                >
                  {a.texto} <span className="text-apoio opacity-80">{a.de}–{a.ate}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-xs">
              <CampoHora id="reserva-hora-inicio" rotulo="Início" valor={periodo.horaInicio} erro={todos.inicio} aoMudar={(v) => mudar({ horaInicio: v })} />
              <CampoHora id="reserva-hora-fim" rotulo="Fim" valor={periodo.horaFim} erro={todos.fim} aoMudar={(v) => mudar({ horaFim: v })} />
            </div>
          </fieldset>

          {/* A duração, para confirmar de relance que está certo */}
          <p className="flex items-center gap-1.5 text-sm text-secundario" aria-live="polite">
            <IconeRelogio className="h-4 w-4" />
            {semErros ? (
              <>
                Duração: <strong className="font-semibold text-texto">{duracaoTexto(`${periodo.dataInicio}T${periodo.horaInicio}`, `${periodo.dataFim}T${periodo.horaFim}`)}</strong>
              </>
            ) : (
              `Até ${LIMITES.DURACAO_MAXIMA_DIAS} dias, com início até ${LIMITES.ANTECEDENCIA_MAXIMA_DIAS} dias a partir de hoje.`
            )}
          </p>

          {/* Os erros (do browser ou do servidor) */}
          {mensagens.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
              {mensagens.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end border-t border-contorno pt-4">
        <BotaoEnviar aEnviar={aEnviar} texto="Ver disponibilidade" textoAEnviar="A procurar…" />
      </div>
    </form>
  );
}

// Uma hora (de 15 em 15 minutos), com o rótulo por cima
function CampoHora({ id, rotulo, valor, erro, aoMudar }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-apoio text-secundario">{rotulo}</label>
      <input
        id={id}
        type="time"
        step={900}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        aria-invalid={Boolean(erro) || undefined}
        className={classesInput(erro)}
      />
    </div>
  );
}

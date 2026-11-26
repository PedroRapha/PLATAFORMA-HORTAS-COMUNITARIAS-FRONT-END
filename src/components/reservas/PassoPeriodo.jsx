import { useState } from 'react';
import { classesInput } from '../gerais/CamposFormulario.jsx';
import { BotaoEnviar } from '../espacos/JanelaModal.jsx';
import { IconeRelogio } from './IconesReservas.jsx';
import { LIMITES, diaDaqui, duracaoTexto, validarPeriodo } from './formatosReserva.js';

// Atalhos para os horários mais comuns (aplicam-se ao dia de início escolhido)
const ATALHOS = [
  { texto: 'Manhã', de: '09:00', ate: '13:00' },
  { texto: 'Tarde', de: '14:00', ate: '18:00' },
  { texto: 'Dia inteiro', de: '09:00', ate: '18:00' },
];

// periodo: { dataInicio, horaInicio, dataFim, horaFim } · aoContinuar(periodo): async (pede a disponibilidade)
export default function PassoPeriodo({ periodo, aoMudar, aoContinuar, errosApi = {} }) {
  const [erros, setErros] = useState({});
  const [aEnviar, setAEnviar] = useState(false);

  const mudar = (campo, valor) => {
    // Ao escolher o dia de início, o dia de fim acompanha (se ainda estiver vazio ou antes dele)
    const novo = { ...periodo, [campo]: valor };
    if (campo === 'dataInicio' && (!periodo.dataFim || periodo.dataFim < valor)) novo.dataFim = valor;
    aoMudar(novo);
    setErros({});
  };

  const aplicarAtalho = ({ de, ate }) => {
    const dia = periodo.dataInicio || diaDaqui(1); // sem dia escolhido, usa amanhã
    aoMudar({ dataInicio: dia, horaInicio: de, dataFim: dia, horaFim: ate });
    setErros({});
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
  const completo = periodo.dataInicio && periodo.horaInicio && periodo.dataFim && periodo.horaFim;
  const semErros = completo && Object.keys(validarPeriodo(periodo)).length === 0;
  const atalhoAtivo = ATALHOS.find(
    (a) => periodo.dataInicio === periodo.dataFim && periodo.horaInicio === a.de && periodo.horaFim === a.ate,
  );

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

      {/* Atalhos: um clique preenche as horas */}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Horários rápidos">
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

      {/* Início e fim lado a lado; no telemóvel, um por baixo do outro */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <GrupoDataHora
          titulo="Início"
          id="reserva-inicio"
          data={periodo.dataInicio}
          hora={periodo.horaInicio}
          minData={diaDaqui(0)}
          maxData={diaDaqui(LIMITES.ANTECEDENCIA_MAXIMA_DIAS)}
          erro={todos.inicio}
          aoMudarData={(v) => mudar('dataInicio', v)}
          aoMudarHora={(v) => mudar('horaInicio', v)}
        />
        <GrupoDataHora
          titulo="Fim"
          id="reserva-fim"
          data={periodo.dataFim}
          hora={periodo.horaFim}
          minData={periodo.dataInicio || diaDaqui(0)}
          erro={todos.fim}
          aoMudarData={(v) => mudar('dataFim', v)}
          aoMudarHora={(v) => mudar('horaFim', v)}
        />
      </div>

      {/* A duração, para confirmar de relance que está certo */}
      <p className="mt-4 flex items-center gap-1.5 text-sm text-secundario" aria-live="polite">
        <IconeRelogio className="h-4 w-4" />
        {semErros ? (
          <>
            Duração: <strong className="font-semibold text-texto">{duracaoTexto(`${periodo.dataInicio}T${periodo.horaInicio}`, `${periodo.dataFim}T${periodo.horaFim}`)}</strong>
          </>
        ) : (
          `Até ${LIMITES.DURACAO_MAXIMA_DIAS} dias, com início até ${LIMITES.ANTECEDENCIA_MAXIMA_DIAS} dias a partir de hoje.`
        )}
      </p>

      <div className="mt-6 flex justify-end border-t border-contorno pt-4">
        <BotaoEnviar aEnviar={aEnviar} texto="Ver disponibilidade" textoAEnviar="A procurar…" />
      </div>
    </form>
  );
}

// Um par "data + hora" com o erro por baixo (os rótulos só se leem no leitor de ecrã)
function GrupoDataHora({ titulo, id, data, hora, minData, maxData, erro, aoMudarData, aoMudarHora }) {
  return (
    <fieldset aria-describedby={erro ? `${id}-erro` : undefined}>
      <legend className="mb-1.5 text-sm font-semibold">{titulo}</legend>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <label htmlFor={`${id}-data`} className="sr-only">Data de {titulo.toLowerCase()}</label>
        <input id={`${id}-data`} type="date" min={minData} max={maxData} value={data} onChange={(e) => aoMudarData(e.target.value)} aria-invalid={Boolean(erro) || undefined} className={classesInput(erro)} />
        <label htmlFor={`${id}-hora`} className="sr-only">Hora de {titulo.toLowerCase()}</label>
        <input id={`${id}-hora`} type="time" step={900} value={hora} onChange={(e) => aoMudarHora(e.target.value)} aria-invalid={Boolean(erro) || undefined} className={`${classesInput(erro)} w-28`} />
      </div>
      {erro && <p id={`${id}-erro`} className="mt-1.5 text-apoio text-erro">{erro}</p>}
    </fieldset>
  );
}

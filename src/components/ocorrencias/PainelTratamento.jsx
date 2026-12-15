// src/components/ocorrencias/PainelTratamento.jsx
// RF079: o Gestor muda o estado e regista as medidas tomadas.
// aoGuardar(dados): async → null se correu bem, ou { mensagem?, erros? }
import { useState } from 'react';
import { AreaTexto } from '../zonasRecursos/CamposEspacos.jsx';
import { BotaoEnviar } from '../zonasRecursos/JanelaModal.jsx';
import { IconeVisto } from '../reservas/IconesReservas.jsx';
import { LIMITES } from './formatosOcorrencia.js';

const OPCOES = [
  { valor: 'EM_ANALISE', texto: 'Em análise', ajuda: 'Está a tratar do problema.' },
  { valor: 'RESOLVIDA', texto: 'Resolvida', ajuda: 'O problema foi resolvido.' },
];

export default function PainelTratamento({ ocorrencia, aoGuardar }) {
  // Começa no passo seguinte ao atual: uma "Aberta" sugere "Em análise"; uma "Em análise" sugere "Resolvida"
  const [estado, setEstado] = useState(ocorrencia.estado === 'EM_ANALISE' ? 'RESOLVIDA' : ocorrencia.estado === 'RESOLVIDA' ? 'RESOLVIDA' : 'EM_ANALISE');
  const [resposta, setResposta] = useState(ocorrencia.resposta ?? '');
  const [erros, setErros] = useState({});
  const [aEnviar, setAEnviar] = useState(false);

  const guardar = async (e) => {
    e.preventDefault();
    if (estado === 'RESOLVIDA' && !resposta.trim()) {
      return setErros({ resposta: 'Para a dar como resolvida, descreva as medidas tomadas.' });
    }
    setAEnviar(true);
    setErros({});
    const erro = await aoGuardar({ estado, ...(resposta.trim() && { resposta: resposta.trim() }) });
    setAEnviar(false);
    if (erro) setErros({ resposta: erro.erros?.resposta?.[0], geral: erro.mensagem });
  };

  return (
    <form onSubmit={guardar} noValidate className="cartao" aria-labelledby="titulo-tratamento">
      <h2 id="titulo-tratamento" className="titulo-seccao">
        Tratamento
      </h2>
      <p className="mt-1 text-sm text-secundario">Quem comunicou é avisado de cada mudança.</p>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-semibold">Estado</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {OPCOES.map((o) => {
            const escolhido = estado === o.valor;
            return (
              <label key={o.valor} className="cursor-pointer">
                <input type="radio" name="tratamento-estado" value={o.valor} checked={escolhido} onChange={() => setEstado(o.valor)} className="peer sr-only" />
                <span
                  className={`flex h-full items-start gap-2 rounded-controle border p-3 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-principal ${
                    escolhido ? 'border-principal bg-suave' : 'border-contorno hover:border-principal'
                  }`}
                >
                  <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${escolhido ? 'border-principal bg-principal' : 'border-contorno'}`}>
                    {escolhido && <IconeVisto className="h-3 w-3 text-superficie" />}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{o.texto}</span>
                    <span className="block text-apoio text-secundario">{o.ajuda}</span>
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4">
        <AreaTexto
          id="tratamento-resposta"
          rotulo="Medidas tomadas"
          opcional={estado !== 'RESOLVIDA'}
          ajuda={estado === 'RESOLVIDA' ? 'Obrigatório para dar como resolvida.' : 'Ex.: «Vou substituir o cabo esta semana.»'}
          erro={erros.resposta}
          valor={resposta}
          aoMudar={(v) => {
            setResposta(v);
            setErros({});
          }}
          maximo={LIMITES.RESPOSTA_MAX}
          linhas={4}
        />
      </div>

      {erros.geral && !erros.resposta && (
        <p role="alert" className="mt-3 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erros.geral}
        </p>
      )}

      <div className="mt-4 flex justify-end">
        <BotaoEnviar aEnviar={aEnviar} texto="Guardar tratamento" textoAEnviar="A guardar…" />
      </div>
    </form>
  );
}

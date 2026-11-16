 import { useEffect, useId, useRef, useState } from 'react';
import CalendarioIntervalo from '../gerais/CalendarioIntervalo.jsx';
import { classesInput } from '../gerais/CamposFormulario.jsx';

// "2026-10-01" → "01/10/2026"
const formatar = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

// O dia de hoje no formato do calendário ("AAAA-MM-DD"), no fuso de quem está a usar
const hojeLocal = () => {
  const agora = new Date();
  const doisDigitos = (n) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
};

// de, ate: "AAAA-MM-DD" ou ""
// aoMudar(de, ate): muda os dois filtros de uma vez
// nomePeriodo: "submissão" ou "avaliação" (o calendário escreve "Selecione o primeiro dia de submissão.")
// erros: { de?: [..], ate?: [..] } vindos da API
export default function FiltroPeriodo({ de, ate, aoMudar, nomePeriodo, erros = {} }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const botao = useRef(null);
  const id = useId();

  // Fecha ao clicar fora ou com Esc (e devolve o foco ao botão, para quem usa teclado)
  useEffect(() => {
    if (!aberto) return;

    const aoClicar = (evento) => {
      if (!caixa.current?.contains(evento.target)) setAberto(false);
    };
    const aoTeclar = (evento) => {
      if (evento.key === 'Escape') {
        setAberto(false);
        botao.current?.focus();
      }
    };

    document.addEventListener('mousedown', aoClicar);
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('mousedown', aoClicar);
      document.removeEventListener('keydown', aoTeclar);
    };
  }, [aberto]);

  const resumo = de && ate ? `${formatar(de)} – ${formatar(ate)}` : de ? `A partir de ${formatar(de)}` : 'Qualquer data';
  const erro = erros.de?.[0] ?? erros.ate?.[0];

  const escolher = (inicio, fim) => {
    aoMudar(inicio, fim);
    // Escolhido o último dia, o intervalo está completo: fecha o calendário
    if (fim) {
      setAberto(false);
      botao.current?.focus();
    }
  };

  const limpar = () => {
    aoMudar('', '');
    setAberto(false);
    botao.current?.focus();
  };

  return (
    <div ref={caixa} className="relative">
      <span id={`${id}-rotulo`} className="mb-1.5 block text-sm">
        Período
      </span>

      <div className="flex gap-2">
        <button
          ref={botao}
          type="button"
          onClick={() => setAberto((a) => !a)}
          aria-expanded={aberto}
          aria-controls={`${id}-calendario`}
          aria-labelledby={`${id}-rotulo ${id}-resumo`}
          className={`${classesInput(Boolean(erro))} flex items-center gap-2 text-left`}
        >
          {/* Ícone de calendário */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="h-5 w-5 shrink-0 text-secundario">
            <rect x="3.5" y="5" width="17" height="15" rx="2" />
            <path d="M3.5 9.5h17M8 3v4M16 3v4" />
          </svg>
          <span id={`${id}-resumo`} className={`flex-1 truncate ${de ? '' : 'text-secundario'}`}>
            {resumo}
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`h-4 w-4 shrink-0 text-secundario transition-transform ${aberto ? 'rotate-180' : ''}`}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {/* Limpar sem ter de abrir o calendário */}
        {(de || ate) && (
          <button
            type="button"
            onClick={limpar}
            aria-label="Limpar período"
            className="shrink-0 rounded-controle border border-contorno px-3 text-secundario hover:bg-suave hover:text-texto"
          >
            ✕
          </button>
        )}
      </div>

      {erro && <p className="mt-1.5 text-apoio text-erro">{erro}</p>}

      {aberto && (
        <div
          id={`${id}-calendario`}
          // Alinhado à direita do campo: assim não sai do ecrã quando o filtro está na última coluna
          className="absolute right-0 z-30 mt-2 w-[min(26rem,calc(100vw-2rem))] rounded-cartao border border-contorno bg-superficie p-4 shadow-xl"
        >
          <CalendarioIntervalo
            inicio={de}
            fim={ate}
            hoje={hojeLocal()}
            legenda="Período"
            nomePeriodo={nomePeriodo}
            aoSelecionar={escolher}
          />
          <div className="mt-3 flex justify-between gap-2 border-t border-contorno pt-3">
            <button type="button" onClick={limpar} className="text-sm font-semibold text-principal hover:underline">
              Limpar
            </button>
            <button type="button" onClick={() => setAberto(false)} className="text-sm font-semibold text-secundario hover:text-texto">
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// src/components/espacos/FiltrosEspacos.jsx
// Peças comuns aos dois separadores: pesquisa, controlo segmentado, estado vazio e esqueleto.
import { useEffect, useState } from 'react';
import { IconePesquisa } from '../gerais/Icones.jsx';

// Pesquisa com "debounce": só muda o filtro 300 ms depois de a pessoa parar de escrever
export function Pesquisa({ id, valor, aoMudar, placeholder }) {
  const [texto, setTexto] = useState(valor);

  // Se o filtro mudar por fora (ex.: "Limpar filtros"), o campo acompanha
  useEffect(() => setTexto(valor), [valor]);

  useEffect(() => {
    if (texto.trim() === valor) return;
    const temporizador = setTimeout(() => aoMudar(texto.trim()), 300);
    return () => clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto]);

  return (
    <div className="relative flex-1">
      <label htmlFor={id} className="sr-only">
        Pesquisar
      </label>
      <IconePesquisa className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secundario" />
      <input
        id={id}
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={placeholder}
        className="min-h-11 w-full rounded-controle border border-contorno bg-superficie py-2.5 pl-10 pr-3 text-sm placeholder:text-secundario/80 focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
      />
    </div>
  );
}

// Um conjunto de botões em que só um está escolhido (ex.: Ativas / Arquivadas / Todas)
// opcoes: [{ valor, texto, total? }]
export function Segmentado({ rotulo, opcoes, valor, aoMudar }) {
  return (
    <div role="group" aria-label={rotulo} className="flex max-w-full shrink-0 overflow-x-auto rounded-controle border border-contorno bg-fundo p-1">
      {opcoes.map((o) => {
        const escolhido = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={escolhido}
            onClick={() => aoMudar(o.valor)}
            className={`flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-controle px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal ${
              escolhido ? 'bg-superficie font-semibold text-texto shadow-sm' : 'text-secundario hover:text-texto'
            }`}
          >
            {o.texto}
            {o.total !== undefined && <span className="text-apoio tabular-nums text-secundario">{o.total}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Quando a lista não tem nada: explica porquê e o que fazer a seguir
export function EstadoVazio({ Icone, titulo, texto, acao }) {
  return (
    <div className="flex flex-col items-center rounded-cartao border border-dashed border-contorno px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-suave text-principal">
        <Icone className="h-7 w-7" />
      </span>
      <p className="mt-4 font-semibold">{titulo}</p>
      <p className="mt-1 max-w-sm text-sm text-secundario">{texto}</p>
      {acao && <div className="mt-5">{acao}</div>}
    </div>
  );
}

// Cartões "fantasma" enquanto a lista carrega pela primeira vez
export function GrelhaEsqueleto({ quantos = 3, classeGrelha }) {
  return (
    <div className={classeGrelha} aria-hidden="true">
      {Array.from({ length: quantos }, (_, i) => (
        <div key={i} className="rounded-cartao border border-contorno bg-superficie p-5">
          <div className="flex animate-pulse items-center gap-3 motion-reduce:animate-none">
            <span className="h-10 w-10 rounded-controle bg-suave" />
            <span className="h-4 w-1/2 rounded bg-suave" />
          </div>
          <div className="mt-4 animate-pulse space-y-2 motion-reduce:animate-none">
            <span className="block h-3 w-4/5 rounded bg-suave" />
            <span className="block h-14 rounded-controle bg-suave" />
          </div>
        </div>
      ))}
    </div>
  );
}

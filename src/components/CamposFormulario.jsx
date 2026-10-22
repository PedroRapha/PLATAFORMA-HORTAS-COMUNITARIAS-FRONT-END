// src/components/CamposFormulario.jsx
// Peças de formulário reutilizadas no Login, Registo e futuras páginas.
import { useState } from 'react';
import { IconeOlho, IconeOlhoRiscado } from './Icones.jsx';

// text-base em telemóveis evita que o iPhone faça zoom ao tocar no campo
export const classesInput = (erro) =>
  `w-full rounded-md border bg-white px-3 py-2.5 text-base placeholder:text-[#9aa39c] focus:outline-none focus:ring-2 sm:text-sm ${
    erro
      ? 'border-red-400 focus:ring-red-200'
      : 'border-[#d9dfd6] focus:border-[#3f6b4c] focus:ring-[#3f6b4c]/20'
  }`;

export function Campo({ id, label, erro, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm">
        {label}
      </label>
      {children}
      <MensagemErro id={`${id}-erro`} erro={erro} />
    </div>
  );
}

// A API devolve uma lista de mensagens por campo; mostramos a primeira
export function MensagemErro({ id, erro }) {
  if (!erro?.length) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-red-600">
      {erro[0]}
    </p>
  );
}

export function AlertaErro({ children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {children}
    </div>
  );
}

export function AlertaSucesso({ children }) {
  if (!children) return null;
  return (
    <div
      role="status"
      className="mt-6 rounded-md border border-[#cfdcc9] bg-[#eef4eb] px-4 py-3 text-sm text-[#2f5a3c]"
    >
      {children}
    </div>
  );
}

export function InputPalavraPasse({ id, placeholder, value, onChange, erro, autoComplete }) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={visivel ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`${classesInput(erro)} pr-11`}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${id}-erro` : undefined}
      />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#5c685f] hover:text-[#1f2a22]"
        aria-label={visivel ? 'Esconder palavra-passe' : 'Mostrar palavra-passe'}
      >
        {visivel ? <IconeOlho /> : <IconeOlhoRiscado />}
      </button>
    </div>
  );
}

export function BotaoPrincipal({ aEnviar, texto, textoAEnviar }) {
  return (
    <button
      type="submit"
      disabled={aEnviar}
      className="w-full rounded-md bg-[#3f6b4c] py-3 text-sm font-semibold text-white transition hover:bg-[#355c41] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3f6b4c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {aEnviar ? textoAEnviar : texto}
    </button>
  );
}

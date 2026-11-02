// src/components/CamposFormulario.jsx
// Peças de formulário reutilizadas no Login, Registo e futuras páginas.
import { useState } from 'react';
import { IconeOlho, IconeOlhoRiscado } from './Icones.jsx';

// text-base em telemóveis evita que o iPhone faça zoom ao tocar no campo
export const classesInput = (erro) =>
  `w-full min-h-12 rounded-controle border bg-superficie px-3 py-2.5 text-base text-texto placeholder:text-secundario focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-fundo disabled:text-texto-desativado sm:text-sm ${
    erro
      ? 'border-erro focus:border-erro focus:ring-erro/20'
      : 'border-contorno focus:border-principal focus:ring-principal/20'
  }`;

export function Campo({ id, label, erro, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm">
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
    <p id={id} className="mt-2 text-apoio text-erro">
      {erro[0]}
    </p>
  );
}

export function AlertaErro({ children }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="mt-6 rounded-controle bg-erro-fundo px-4 py-4 text-sm text-erro"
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
      className="mt-6 rounded-controle bg-sucesso-fundo px-4 py-4 text-sm text-sucesso"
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
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-secundario hover:text-texto"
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
      className="botao-principal w-full"
    >
      {aEnviar ? textoAEnviar : texto}
    </button>
  );
}

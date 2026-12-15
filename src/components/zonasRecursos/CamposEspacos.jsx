// src/components/espacos/CamposEspacos.jsx
// Campos dos formulários desta secção, todos com o mesmo aspeto:
// rótulo, "(opcional)", texto de ajuda, contador de caracteres e o erro vindo da API.
import { classesInput } from '../gerais/CamposFormulario.jsx';

// O rótulo, a ajuda e o erro à volta de um controlo (input, textarea, select...)
export function Campo({ id, rotulo, opcional, ajuda, erro, contador, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {rotulo}
          {opcional && <span className="font-normal text-secundario"> (opcional)</span>}
        </label>
        {contador}
      </div>
      {children}
      {erro ? (
        <p id={`${id}-erro`} className="mt-1.5 text-apoio text-erro">
          {erro}
        </p>
      ) : (
        ajuda && (
          <p id={`${id}-ajuda`} className="mt-1.5 text-apoio text-secundario">
            {ajuda}
          </p>
        )
      )}
    </div>
  );
}

// "120/1000", que fica laranja perto do limite
export function Contador({ valor = '', maximo }) {
  const perto = valor.length > maximo * 0.9;
  return (
    <span className={`text-apoio tabular-nums ${perto ? 'text-aviso' : 'text-secundario'}`} aria-live="polite">
      {valor.length}/{maximo}
    </span>
  );
}

// Os atributos de acessibilidade que ligam o controlo ao erro ou à ajuda
export const ligarAjuda = (id, erro, ajuda) => ({
  'aria-invalid': Boolean(erro) || undefined,
  'aria-describedby': erro ? `${id}-erro` : ajuda ? `${id}-ajuda` : undefined,
});

export function CampoTexto({ id, rotulo, opcional, ajuda, erro, valor, aoMudar, maximo, ...props }) {
  return (
    <Campo id={id} rotulo={rotulo} opcional={opcional} ajuda={ajuda} erro={erro}>
      <input
        id={id}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        maxLength={maximo}
        className={classesInput(erro)}
        {...ligarAjuda(id, erro, ajuda)}
        {...props}
      />
    </Campo>
  );
}

export function AreaTexto({ id, rotulo, opcional, ajuda, erro, valor, aoMudar, maximo, linhas = 4, ...props }) {
  return (
    <Campo
      id={id}
      rotulo={rotulo}
      opcional={opcional}
      ajuda={ajuda}
      erro={erro}
      contador={maximo && <Contador valor={valor} maximo={maximo} />}
    >
      <textarea
        id={id}
        rows={linhas}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        maxLength={maximo}
        className={`${classesInput(erro)} resize-y leading-relaxed`}
        {...ligarAjuda(id, erro, ajuda)}
        {...props}
      />
    </Campo>
  );
}

// Só os campos que mudaram em relação ao valor inicial (para os PATCH).
// "" num campo que tinha texto é uma alteração: a API apaga esse texto.
export const camposAlterados = (valores, iniciais) =>
  Object.fromEntries(
    Object.entries(valores).filter(([campo, valor]) => (valor ?? '') !== (iniciais[campo] ?? '')),
  );

// Os erros da API vêm como { campo: ["mensagem"] } → { campo: "mensagem" }
export const primeirosErros = (erros = {}) =>
  Object.fromEntries(Object.entries(erros).map(([campo, lista]) => [campo, lista?.[0]]));

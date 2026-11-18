// src/components/espacos/CartaoRecurso.jsx
// Um recurso partilhado: categoria, nome, quantidade e estado.
// Quem gere pode editar e mudar o estado logo no cartão (sem abrir o formulário).
import EstadoRecurso, { ESTADOS_RECURSO } from './EstadoRecurso.jsx';
import IconeDaCategoria from './IconeDaCategoria.jsx';
import { BotaoAcao } from './CartaoZona.jsx';
import { IconeEditar } from './IconesEspacos.jsx';

export default function CartaoRecurso({ recurso, podeGerir, aoEditar, aoMudarEstado, aMudar }) {
  const inativo = recurso.estado === 'INATIVO';
  const idEstado = `estado-recurso-${recurso.id}`;

  return (
    <article
      aria-label={`${recurso.nome}, ${recurso.quantidade} ${recurso.quantidade === 1 ? 'unidade' : 'unidades'}`}
      className={`flex h-full flex-col rounded-cartao border border-contorno p-4 transition-shadow hover:shadow-md ${
        inativo ? 'bg-fundo' : 'bg-superficie'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-apoio text-secundario">
          <IconeDaCategoria categoria={recurso.categoria} tamanho="sm" />
          <span className="truncate">{recurso.categoria.nome}</span>
        </span>
        <EstadoRecurso estado={recurso.estado} />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <h3 className={`min-w-0 font-semibold leading-snug ${inativo ? 'text-secundario' : ''}`}>{recurso.nome}</h3>
        {/* A quantidade em destaque: é o que se procura ao planear uma tarefa */}
        <p className="shrink-0 text-right leading-none">
          <span className={`block text-2xl font-semibold tabular-nums ${inativo ? 'text-secundario' : ''}`}>
            {recurso.quantidade}
          </span>
          <span className="text-apoio text-secundario">{recurso.quantidade === 1 ? 'unidade' : 'unidades'}</span>
        </p>
      </div>

      {podeGerir && (
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-contorno pt-3">
            <BotaoAcao Icone={IconeEditar} texto="Editar" aoClicar={() => aoEditar(recurso)} />

            {/* Mudar o estado sem abrir o formulário (passar a INATIVO pede confirmação) */}
            <div>
              <label htmlFor={idEstado} className="sr-only">
                Estado de {recurso.nome}
              </label>
              <select
                id={idEstado}
                value={recurso.estado}
                disabled={aMudar}
                onChange={(e) => aoMudarEstado(recurso, e.target.value)}
                className="min-h-10 rounded-controle border border-contorno bg-superficie px-2 text-sm text-texto focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25 disabled:opacity-60"
              >
                {ESTADOS_RECURSO.map((e) => (
                  <option key={e.valor} value={e.valor}>
                    {e.texto}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

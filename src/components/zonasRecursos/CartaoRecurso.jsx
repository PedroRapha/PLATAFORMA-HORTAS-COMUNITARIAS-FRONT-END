import EstadoRecurso, { ESTADOS_RECURSO } from './EstadoRecurso.jsx';
import IconeDaCategoria from './IconeDaCategoria.jsx';
import { BotaoAcao } from './CartaoZona.jsx';
import { IconeEditar, IconeCalendario } from './IconesEspacos.jsx';

export default function CartaoRecurso({ recurso, podeGerir, aoEditar, aoMudarEstado, aoIndisponibilidades, aMudar }) {
  const inativo = recurso.estado === 'INATIVO';
  // RF059: unidades paradas hoje (vem da API; se não vier, não se mostra nada)
  const paradasHoje = recurso.indisponiveisHoje ?? 0;
  const idEstado = `estado-recurso-${recurso.id}`;

  return (
    <article
      aria-label={`${recurso.nome}, ${recurso.quantidade} ${recurso.quantidade === 1 ? 'unidade' : 'unidades'}`}
      className={`flex h-full flex-col rounded-cartao border border-contorno p-4 transition-shadow hover:shadow-md ${
        inativo ? 'bg-fundo' : 'bg-superficie'
      }`}
    >
      {/* O ícone da categoria em destaque, como nas zonas comuns */}
      <div className="flex items-start gap-3">
        <IconeDaCategoria categoria={recurso.categoria} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-apoio text-secundario">{recurso.categoria.nome}</p>
            <EstadoRecurso estado={recurso.estado} />
          </div>
          <h3 className={`mt-0.5 font-semibold leading-snug ${inativo ? 'text-secundario' : ''}`}>{recurso.nome}</h3>
        </div>
      </div>

      {/* A quantidade em destaque: é o que se procura ao planear uma tarefa */}
      <p className="mt-3 flex items-baseline gap-1.5">
        <span className={`text-2xl font-semibold tabular-nums ${inativo ? 'text-secundario' : ''}`}>
          {recurso.quantidade}
        </span>
        <span className="text-apoio text-secundario">{recurso.quantidade === 1 ? 'unidade' : 'unidades'}</span>
      </p>

      {/* RF059: o aviso aparece a todos, porque ajuda a planear (ex.: só há 4 regadores esta semana) */}
      {!inativo && paradasHoje > 0 && (
        <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-aviso-fundo px-2.5 py-0.5 text-apoio font-semibold text-aviso">
          <IconeCalendario className="h-3.5 w-3.5" />
          {paradasHoje >= recurso.quantidade
            ? 'Indisponível hoje'
            : `${paradasHoje} ${paradasHoje === 1 ? 'indisponível' : 'indisponíveis'} hoje · ${recurso.quantidade - paradasHoje} livres`}
        </p>
      )}

      {podeGerir && (
        <div className="mt-auto pt-4">
          {/* flex-wrap: em cartões estreitos, o estado passa para a linha de baixo */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-t border-contorno pt-3">
            <BotaoAcao Icone={IconeEditar} texto="Editar" aoClicar={() => aoEditar(recurso)} />
            <BotaoAcao
              Icone={IconeCalendario}
              texto="Indisponibilidades"
              aoClicar={() => aoIndisponibilidades(recurso)}
            />

            {/* Mudar o estado sem abrir o formulário (passar a INATIVO pede confirmação) */}
            <div className="ml-auto">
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

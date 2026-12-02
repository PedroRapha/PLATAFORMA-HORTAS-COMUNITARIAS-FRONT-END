import { IconeSeta } from '../reservas/IconesReservas.jsx';
import { IconeEnvelope, IconeEnvelopeAberto } from './IconesNotificacoes.jsx';
import { aparenciaDoTipo, dataCompleta, quandoFoi } from './formatosNotificacao.js';

export default function LinhaNotificacao({ notificacao, aoAbrir, aoAlternar, ocupada }) {
  const { titulo, mensagem, criadaEm, lidaEm, linkDestino, tipo } = notificacao;
  const lida = Boolean(lidaEm);
  const { Icone, tom, area } = aparenciaDoTipo(tipo);

  // O título: botão (abre) quando há destino; texto simples quando não há
  const conteudoTitulo = (
    <>
      {!lida && <span className="sr-only">Não lida: </span>}
      {titulo}
    </>
  );

  return (
    <li
      className={`group relative flex gap-3.5 overflow-hidden rounded-cartao border p-4 transition-[border-color,box-shadow,background-color] sm:gap-4 sm:p-5 ${
        lida
          ? 'border-contorno bg-superficie/70'
          : 'border-principal/25 bg-superficie shadow-sm'
      } ${linkDestino ? 'hover:border-principal/40 hover:shadow-md focus-within:border-principal/40' : ''}`}
    >
      {/* A barra das não lidas */}
      {!lida && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-principal" />}

      {/* O ícone do tipo (mais apagado depois de lida) */}
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-controle ${tom.icone} ${lida ? 'opacity-70' : ''}`}>
        <Icone className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        {/* Área · hora · ponto */}
        <div className="flex items-center gap-2 text-apoio">
          <span className={`font-semibold uppercase tracking-wide ${lida ? 'text-secundario' : tom.area}`}>{area}</span>
          <span aria-hidden="true" className="text-contorno">•</span>
          <time dateTime={criadaEm} title={dataCompleta(criadaEm)} className="tabular-nums text-secundario">
            {quandoFoi(criadaEm)}
          </time>
          {!lida && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-principal" />}
        </div>

        <h3 className={`mt-1 leading-snug ${lida ? 'font-medium text-secundario' : 'font-semibold text-texto'}`}>
          {linkDestino ? (
            <button
              type="button"
              onClick={() => aoAbrir(notificacao)}
              className="text-left after:absolute after:inset-0 after:rounded-cartao focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-principal"
            >
              {conteudoTitulo}
            </button>
          ) : (
            conteudoTitulo
          )}
        </h3>

        <p className={`mt-1 text-sm leading-relaxed ${lida ? 'text-secundario' : 'text-texto/80'}`}>{mensagem}</p>

        {linkDestino && (
          <span aria-hidden="true" className="mt-2.5 inline-flex items-center gap-1 text-apoio font-semibold text-principal">
            Abrir
            <IconeSeta className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>

      {/* Lida ⇄ não lida. Em ecrãs com rato aparece ao passar por cima; no telemóvel está sempre visível. */}
      <button
        type="button"
        onClick={() => aoAlternar(notificacao)}
        disabled={ocupada}
        aria-label={lida ? `Marcar «${titulo}» como não lida` : `Marcar «${titulo}» como lida`}
        title={lida ? 'Marcar como não lida' : 'Marcar como lida'}
        className="relative z-10 -mr-1.5 -mt-1.5 flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full text-secundario transition hover:bg-suave hover:text-principal focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal disabled:opacity-40 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100"
      >
        {lida ? <IconeEnvelope className="h-[18px] w-[18px]" /> : <IconeEnvelopeAberto className="h-[18px] w-[18px]" />}
      </button>
    </li>
  );
}

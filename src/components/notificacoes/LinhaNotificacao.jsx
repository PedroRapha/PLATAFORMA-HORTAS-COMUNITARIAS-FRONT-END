// src/components/notificacoes/LinhaNotificacao.jsx
// Uma notificação na lista. As não lidas têm um ponto verde e o título a negrito.
//   aoAbrir(n): vai para o linkDestino (e marca como lida) · aoAlternar(n): lida ⇄ não lida
import { IconeSeta } from '../reservas/IconesReservas.jsx';
import { IconeEnvelope, IconeEnvelopeAberto } from './IconesNotificacoes.jsx';
import { aparenciaDoTipo, dataCompleta, quandoFoi } from './formatosNotificacao.js';

export default function LinhaNotificacao({ notificacao, aoAbrir, aoAlternar, ocupada }) {
  const { titulo, mensagem, criadaEm, lidaEm, linkDestino, tipo } = notificacao;
  const lida = Boolean(lidaEm);
  const { Icone, classes } = aparenciaDoTipo(tipo);

  return (
    <li className={`relative flex gap-3 px-4 py-4 transition-colors sm:px-5 ${lida ? '' : 'bg-suave/40'}`}>
      {/* O ponto das não lidas (o texto escondido diz-o ao leitor de ecrã) */}
      <span aria-hidden="true" className={`absolute left-1.5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full sm:left-2 ${lida ? 'bg-transparent' : 'bg-principal'}`} />

      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${classes}`}>
        <Icone className="h-5 w-5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className={`leading-snug ${lida ? 'font-medium text-texto' : 'font-semibold text-texto'}`}>
            {!lida && <span className="sr-only">Não lida: </span>}
            {titulo}
          </p>
          <time dateTime={criadaEm} title={dataCompleta(criadaEm)} className="shrink-0 text-apoio tabular-nums text-secundario">
            {quandoFoi(criadaEm)}
          </time>
        </div>
        <p className={`mt-0.5 text-sm ${lida ? 'text-secundario' : 'text-texto'}`}>{mensagem}</p>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          {linkDestino && (
            <button
              type="button"
              onClick={() => aoAbrir(notificacao)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-controle px-2 text-sm font-semibold text-principal hover:bg-suave"
            >
              Ver
              <IconeSeta className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => aoAlternar(notificacao)}
            disabled={ocupada}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-controle px-2 text-sm text-secundario hover:bg-suave hover:text-texto disabled:opacity-50"
          >
            {lida ? <IconeEnvelope className="h-4 w-4" /> : <IconeEnvelopeAberto className="h-4 w-4" />}
            {lida ? 'Marcar como não lida' : 'Marcar como lida'}
          </button>
        </div>
      </div>
    </li>
  );
}

const TONS = {
  principal: { icone: 'bg-suave text-principal', anel: 'border-principal ring-principal/25' },
  sucesso: { icone: 'bg-sucesso-fundo text-sucesso', anel: 'border-sucesso ring-sucesso/25' },
  aviso: { icone: 'bg-aviso-fundo text-aviso', anel: 'border-aviso ring-aviso/25' },
  neutro: { icone: 'bg-fundo text-secundario', anel: 'border-texto/40 ring-texto/10' },
};

export default function ResumoParticipantes({ indicadores, aCarregar }) {
  return (
    // 2 colunas no telemóvel; 4 numa faixa estreita a partir de "sm"
    <ul className="mt-5 grid grid-cols-2 gap-6 sm:max-w-[33rem] sm:grid-cols-4">
      {indicadores.map(({ chave, rotulo, valor, Icone, tom, ativo, aoEscolher, detalhe }) => {
        const cores = TONS[tom] ?? TONS.neutro;
        const destaque = tom === 'aviso' && valor > 0;

        return (
          <li key={chave}>
            <button
              type="button"
              onClick={aoEscolher}
              aria-pressed={ativo}
              title={detalhe ? `${rotulo}: ${detalhe}` : rotulo}
              className={`relative flex h-full w-full flex-col rounded-controle border bg-superficie px-3 py-2.5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                ativo ? `ring-4 ${cores.anel}` : 'border-contorno focus-visible:ring-principal/25'
              }`}
            >
              {/* Um ponto a pulsar quando há atribuições a precisar de atenção */}
              {destaque && (
                <span className="absolute right-2 top-2 flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-aviso opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-aviso" />
                </span>
              )}

              <span className="flex items-center gap-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-controle ${cores.icone}`}>
                  <Icone className="h-4 w-4" />
                </span>
                <span className="text-xl font-semibold tabular-nums leading-none">
                  {aCarregar ? (
                    <span className="inline-block h-5 w-6 animate-pulse rounded bg-suave align-middle" />
                  ) : (
                    valor
                  )}
                </span>
              </span>
              <span className="mt-1.5 block text-apoio font-medium leading-snug">{rotulo}</span>
              {detalhe && <span className="sr-only">, {detalhe}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

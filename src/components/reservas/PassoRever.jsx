import IconeDaCategoria from '../zonasRecursos/IconeDaCategoria.js';
import { BotaoEnviar } from '../zonasRecursos/JanelaModal.jsx';
import { IconeVoltar } from './IconesReservas.jsx';

// itens: [{ recurso, quantidade }] · erro: mensagem a mostrar (ex.: saldo zero)
export default function PassoRever({ nomeHorta, textoInicio, textoFim, textoDuracao, itens, aoVoltar, aoConfirmar, aEnviar, erro }) {
  const unidades = itens.reduce((total, i) => total + i.quantidade, 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        aoConfirmar();
      }}
      className="cartao"
    >
      <h2 className="titulo-seccao">Resumo da reserva</h2>

      {/* Horta, início, fim e duração, numa faixa (como no mockup) */}
      <dl className="mt-4 grid gap-4 rounded-controle bg-fundo p-4 sm:grid-cols-4">
        <Dado rotulo="Horta" valor={nomeHorta} />
        <Dado rotulo="Início" valor={textoInicio} />
        <Dado rotulo="Fim" valor={textoFim} />
        <Dado rotulo="Duração" valor={textoDuracao} />
      </dl>

      {/* Os recursos e as quantidades */}
      <div className="mt-5 overflow-hidden rounded-controle border border-contorno">
        <table className="w-full text-sm">
          <thead className="bg-fundo text-left text-apoio uppercase tracking-wide text-secundario">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">Recurso</th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">Quantidade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-contorno">
            {itens.map(({ recurso, quantidade }) => (
              <tr key={recurso.id}>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-3">
                    <IconeDaCategoria categoria={recurso.categoria} tamanho="sm" />
                    <span>
                      <span className="block font-semibold">{recurso.nome}</span>
                      <span className="block text-apoio text-secundario">{recurso.categoria.nome}</span>
                    </span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {quantidade} {quantidade === 1 ? 'unidade' : 'unidades'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-fundo">
            <tr>
              <th scope="row" className="px-4 py-2.5 text-left font-semibold">Total</th>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                {unidades} {unidades === 1 ? 'unidade' : 'unidades'}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mt-2 text-apoio text-secundario">Todos os itens partilham a mesma horta e o mesmo período.</p>

      {erro && (
        <p role="alert" className="mt-4 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erro}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-contorno pt-4 sm:flex-row sm:justify-between">
        <button type="button" onClick={aoVoltar} disabled={aEnviar} className="botao-secundario inline-flex items-center justify-center gap-2">
          <IconeVoltar className="h-4 w-4" />
          Alterar seleção
        </button>
        <BotaoEnviar aEnviar={aEnviar} texto="Confirmar reserva" textoAEnviar="A reservar…" />
      </div>
    </form>
  );
}

function Dado({ rotulo, valor }) {
  return (
    <div>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-0.5 font-semibold">{valor}</dd>
    </div>
  );
}

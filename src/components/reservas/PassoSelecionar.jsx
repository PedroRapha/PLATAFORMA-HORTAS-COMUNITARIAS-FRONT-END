import { useMemo, useState } from 'react';
import IconeDaCategoria from '../zonasRecursos/IconeDaCategoria.jsx';
import { Pesquisa, EstadoVazio } from '../zonasRecursos/FiltrosEspacos.jsx';
import { IconeRecurso, IconeAviso } from '../zonasRecursos/IconesEspacos.jsx';
import { IconeRelogio, IconeSeta } from './IconesReservas.jsx';

// recursos: [{ id, nome, estado, categoria, total, disponivel }]
// selecao: { [idRecurso]: quantidade } · falhas: recursos que falharam ao confirmar (UC.05 8.a)
export default function PassoSelecionar({ recursos, selecao, aoMudarSelecao, textoPeriodo, aoAlterarPeriodo, aoContinuar, falhas }) {
  const [pesquisa, setPesquisa] = useState('');
  const [categoria, setCategoria] = useState('');
  const [soLivres, setSoLivres] = useState(false);

  // As categorias que existem nesta lista (para o filtro)
  const categorias = useMemo(() => {
    const vistas = new Map();
    for (const r of recursos) vistas.set(r.categoria.id, r.categoria.nome);
    return [...vistas].map(([id, nome]) => ({ id, nome }));
  }, [recursos]);

  // Filtra e agrupa por categoria: [{ categoria, recursos: [...] }]
  const grupos = useMemo(() => {
    const termo = pesquisa.toLocaleLowerCase('pt');
    const visiveis = recursos.filter(
      (r) =>
        (!termo || r.nome.toLocaleLowerCase('pt').includes(termo)) &&
        (!categoria || String(r.categoria.id) === categoria) &&
        (!soLivres || r.disponivel > 0 || selecao[r.id]),
    );
    const porCategoria = new Map();
    for (const r of visiveis) {
      if (!porCategoria.has(r.categoria.id)) porCategoria.set(r.categoria.id, { categoria: r.categoria, recursos: [] });
      porCategoria.get(r.categoria.id).recursos.push(r);
    }
    return [...porCategoria.values()];
  }, [recursos, pesquisa, categoria, soLivres, selecao]);

  // Muda a quantidade de um recurso (0 = tira-o da seleção)
  const definir = (recurso, quantidade) => {
    const q = Math.max(0, Math.min(recurso.disponivel, quantidade));
    const nova = { ...selecao };
    if (q === 0) delete nova[recurso.id];
    else nova[recurso.id] = q;
    aoMudarSelecao(nova);
  };

  const escolhidos = Object.keys(selecao).length;
  const unidades = Object.values(selecao).reduce((total, q) => total + q, 0);
  const livres = recursos.filter((r) => r.disponivel > 0).length;

  return (
    <div className="space-y-4">
      {/* O período escolhido, sempre à vista, com atalho para o mudar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-cartao border border-contorno bg-superficie px-4 py-3">
        <p className="flex items-center gap-2 text-sm">
          <IconeRelogio className="h-4 w-4 text-principal" />
          <span className="font-semibold">{textoPeriodo}</span>
        </p>
        <button type="button" onClick={aoAlterarPeriodo} className="text-sm font-semibold text-principal hover:underline">
          Alterar período
        </button>
      </div>

      {/* UC.05 8.a: ao confirmar, alguém ficou com unidades entretanto */}
      {falhas?.length > 0 && (
        <div role="alert" className="rounded-cartao border border-aviso/40 bg-aviso-fundo p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <IconeAviso className="h-4 w-4 text-aviso" />
            Entretanto, alguns recursos deixaram de ter quantidade suficiente
          </p>
          <ul className="mt-2 space-y-1 pl-6">
            {falhas.map((f) => (
              <li key={f.idRecurso}>
                <strong className="font-semibold">{f.nome}</strong>: pediu {f.pedida}, há {f.disponivel} {f.disponivel === 1 ? 'livre' : 'livres'}.
              </li>
            ))}
          </ul>
          <p className="mt-2 text-secundario">As quantidades foram ajustadas. Confirme a seleção ou mude o período.</p>
        </div>
      )}

      <section className="cartao" aria-label="Recursos disponíveis">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="titulo-seccao">Escolha os recursos</h2>
          <p className="text-sm text-secundario">
            <strong className="font-semibold text-texto">{livres}</strong> de {recursos.length} com unidades livres neste período
          </p>
        </div>

        {/* Ferramentas: pesquisa, categoria e "só com unidades livres" */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Pesquisa id="pesquisa-reserva" valor={pesquisa} aoMudar={setPesquisa} placeholder="Pesquisar recursos" />
          <label htmlFor="filtro-categoria-reserva" className="sr-only">Categoria</label>
          <select
            id="filtro-categoria-reserva"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="min-h-11 rounded-controle border border-contorno bg-superficie px-3 text-sm focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
          >
            <option value="">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
          <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={soLivres} onChange={(e) => setSoLivres(e.target.checked)} className="h-4 w-4 accent-principal" />
            Só com unidades livres
          </label>
        </div>

        {/* A lista, agrupada por categoria */}
        <div className="mt-5 space-y-6">
          {grupos.length === 0 ? (
            <EstadoVazio
              Icone={IconeRecurso}
              titulo={recursos.length === 0 ? 'Esta horta ainda não tem recursos' : 'Nenhum recurso corresponde aos filtros'}
              texto={recursos.length === 0 ? 'Quando o Gestor registar recursos, pode reservá-los aqui.' : 'Experimente outra pesquisa ou outra categoria.'}
            />
          ) : (
            grupos.map(({ categoria: cat, recursos: lista }) => (
              <div key={cat.id}>
                <h3 className="mb-2 flex items-center gap-2 text-apoio font-semibold uppercase tracking-wide text-secundario">
                  <IconeDaCategoria categoria={cat} tamanho="sm" />
                  {cat.nome}
                </h3>
                <ul className="divide-y divide-contorno overflow-hidden rounded-controle border border-contorno">
                  {lista.map((recurso) => (
                    <LinhaRecurso key={recurso.id} recurso={recurso} quantidade={selecao[recurso.id] ?? 0} aoDefinir={(q) => definir(recurso, q)} />
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Barra fixa em baixo: o que já está escolhido e o botão para avançar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-cartao border border-contorno bg-superficie/95 px-4 py-3 shadow-lg backdrop-blur">
        <p className="text-sm" aria-live="polite">
          {escolhidos === 0 ? (
            <span className="text-secundario">Ainda não escolheu nenhum recurso.</span>
          ) : (
            <>
              <strong className="font-semibold">{escolhidos}</strong> {escolhidos === 1 ? 'recurso' : 'recursos'} ·{' '}
              <strong className="font-semibold">{unidades}</strong> {unidades === 1 ? 'unidade' : 'unidades'}
            </>
          )}
        </p>
        <button type="button" onClick={aoContinuar} disabled={escolhidos === 0} className="botao-principal inline-flex shrink-0 items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
          Rever reserva
          <IconeSeta className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// Uma linha: o recurso, quanto há livre (com uma barra) e a quantidade a reservar
function LinhaRecurso({ recurso, quantidade, aoDefinir }) {
  const emManutencao = recurso.estado !== 'DISPONIVEL';
  const esgotado = !emManutencao && recurso.disponivel === 0;
  const indisponivel = emManutencao || esgotado;
  const escolhido = quantidade > 0;
  const idQuantidade = `qtd-recurso-${recurso.id}`;

  return (
    <li className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors ${escolhido ? 'bg-suave/60' : indisponivel ? 'bg-fundo' : 'bg-superficie'}`}>
      <div className="min-w-0 flex-1 basis-48">
        <p className={`font-semibold ${indisponivel ? 'text-secundario' : ''}`}>{recurso.nome}</p>
        {emManutencao ? (
          <p className="mt-0.5 text-apoio font-semibold text-aviso">Em manutenção</p>
        ) : esgotado ? (
          <p className="mt-0.5 text-apoio font-semibold text-erro">Esgotado neste período</p>
        ) : (
          <div className="mt-1 flex items-center gap-2">
            {/* Barra: quanto do total está livre neste período */}
            <span aria-hidden="true" className="h-1.5 w-20 overflow-hidden rounded-full bg-contorno">
              <span className="block h-full rounded-full bg-sucesso" style={{ width: `${(recurso.disponivel / recurso.total) * 100}%` }} />
            </span>
            <span className="text-apoio text-secundario tabular-nums">
              {recurso.disponivel} de {recurso.total} {recurso.disponivel === 1 ? 'livre' : 'livres'}
            </span>
          </div>
        )}
      </div>

      {/* Quantidade: "Adicionar" e depois − / número / + (no máximo o que há livre) */}
      {!indisponivel &&
        (escolhido ? (
          <div className="flex items-center" role="group" aria-label={`Quantidade de ${recurso.nome}`}>
            <button type="button" onClick={() => aoDefinir(quantidade - 1)} aria-label={quantidade === 1 ? `Tirar ${recurso.nome}` : 'Menos uma'} className="h-10 w-10 rounded-l-controle border border-r-0 border-contorno bg-superficie text-lg text-secundario hover:bg-suave">
              −
            </button>
            <label htmlFor={idQuantidade} className="sr-only">Quantidade de {recurso.nome}</label>
            <input
              id={idQuantidade}
              type="number"
              inputMode="numeric"
              min={0}
              max={recurso.disponivel}
              value={quantidade}
              onChange={(e) => aoDefinir(Number(e.target.value) || 0)}
              // Sem as setas do browser: já há os botões − e +
              className="h-10 w-14 border border-contorno bg-superficie text-center text-sm font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
            />
            <button type="button" onClick={() => aoDefinir(quantidade + 1)} disabled={quantidade >= recurso.disponivel} aria-label="Mais uma" className="h-10 w-10 rounded-r-controle border border-l-0 border-contorno bg-superficie text-lg text-secundario hover:bg-suave disabled:opacity-40">
              +
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => aoDefinir(1)} className="botao-secundario min-h-10 px-4">
            Adicionar
          </button>
        ))}
    </li>
  );
}

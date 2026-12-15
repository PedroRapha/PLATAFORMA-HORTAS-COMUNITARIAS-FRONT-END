// src/components/ocorrencias/FormularioOcorrencia.jsx
// Os campos da ocorrência (RF077), em duas partes, como no mockup:
//   1. Local da ocorrência: a horta e, opcionalmente, um talhão, recurso ou zona comum;
//   2. O problema: tipo, título, descrição, urgência e fotografia.
// valores: { local, idLocal, tipo, titulo, descricao, urgencia, foto } · opcoes: { horta, talhoes, recursos, zonas }
import { Segmentado } from '../zonasRecursos/FiltrosEspacos.jsx';
import { CampoTexto, AreaTexto, Campo } from '../zonasRecursos/CamposEspacos.jsx';
import { classesInput } from '../gerais/CamposFormulario.jsx';
import { IconeVisto } from '../reservas/IconesReservas.jsx';
import { IconeLocal } from './IconesOcorrencias.jsx';
import CampoFoto from './CampoFoto.jsx';
import { LIMITES, LOCAIS, TIPOS, URGENCIAS } from './formatosOcorrencia.js';

export default function FormularioOcorrencia({ valores, aoMudar, opcoes, erros = {}, desativado }) {
  // Mudar de "Associar a" apaga o local escolhido antes (um talhão não é um recurso)
  const mudarLocal = (local) => aoMudar({ local, idLocal: '' });
  const listaDoLocal = valores.local !== 'NENHUM' ? opcoes[LOCAIS[valores.local].campo] : [];

  return (
    <div className="space-y-6">
      {/* ---------- 1. Onde ---------- */}
      <section className="cartao" aria-labelledby="titulo-local">
        <h2 id="titulo-local" className="titulo-seccao">
          Local da ocorrência
        </h2>
        <p className="mt-1 text-sm text-secundario">Associar a um local é opcional, mas ajuda o Gestor a encontrar o problema.</p>

        <div className="mt-4 flex items-center gap-2 rounded-controle bg-fundo px-3 py-2.5 text-sm">
          <IconeLocal className="h-4 w-4 text-principal" />
          <span className="text-secundario">Horta:</span>
          <strong className="font-semibold">{opcoes.horta.nome}</strong>
        </div>

        {/* min-w-0: o fieldset, por defeito, não encolhe abaixo do conteúdo (a barra saía do ecrã no telemóvel) */}
        <fieldset className="mt-5 min-w-0">
          <legend className="mb-1.5 text-sm font-semibold">
            Associar a <span className="font-normal text-secundario">(opcional)</span>
          </legend>
          <Segmentado
            rotulo="Associar a"
            opcoes={Object.entries(LOCAIS).map(([valor, { texto, campo }]) => ({
              valor,
              texto,
              ...(campo && { total: opcoes[campo].length }),
            }))}
            valor={valores.local}
            aoMudar={mudarLocal}
          />
        </fieldset>

        {valores.local !== 'NENHUM' && (
          <div className="mt-4 max-w-md">
            {listaDoLocal.length === 0 ? (
              <p className="rounded-controle bg-fundo px-3 py-2.5 text-sm text-secundario">
                Esta horta não tem {LOCAIS[valores.local].texto.toLowerCase()}s registados. Escolha outra opção ou «Sem associação».
              </p>
            ) : (
              <Campo id="ocorrencia-local" rotulo={LOCAIS[valores.local].texto} erro={erros.idLocal}>
                <select
                  id="ocorrencia-local"
                  value={valores.idLocal}
                  onChange={(e) => aoMudar({ idLocal: e.target.value ? Number(e.target.value) : '' })}
                  disabled={desativado}
                  aria-invalid={Boolean(erros.idLocal) || undefined}
                  className={classesInput(erros.idLocal)}
                >
                  <option value="">Escolha {LOCAIS[valores.local].artigo}…</option>
                  {listaDoLocal.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nome}
                      {x.categoria ? ` (${x.categoria.nome})` : ''}
                    </option>
                  ))}
                </select>
              </Campo>
            )}
          </div>
        )}
      </section>

      {/* ---------- 2. O problema ---------- */}
      <section className="cartao" aria-labelledby="titulo-dados">
        <h2 id="titulo-dados" className="titulo-seccao">
          O problema
        </h2>
        <p className="mt-1 text-sm text-secundario">* Campos obrigatórios.</p>

        {/* O tipo: cartões com ícone (mais rápidos de reconhecer do que uma lista) */}
        <fieldset className="mt-5 min-w-0" aria-describedby={erros.tipo ? 'ocorrencia-tipo-erro' : undefined}>
          <legend className="mb-2 text-sm font-semibold">Tipo de problema *</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(TIPOS).map(([valor, { texto, exemplo, Icone }]) => {
              const escolhido = valores.tipo === valor;
              return (
                <label key={valor} className="cursor-pointer">
                  <input
                    type="radio"
                    name="ocorrencia-tipo"
                    value={valor}
                    checked={escolhido}
                    onChange={() => aoMudar({ tipo: valor })}
                    disabled={desativado}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-full items-start gap-3 rounded-controle border p-3 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-principal ${
                      escolhido ? 'border-principal bg-suave' : erros.tipo ? 'border-erro/50 hover:border-principal' : 'border-contorno hover:border-principal'
                    }`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-controle ${escolhido ? 'bg-principal text-superficie' : 'bg-fundo text-principal'}`}>
                      <Icone className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{texto}</span>
                      <span className="block text-apoio text-secundario">{exemplo}</span>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {erros.tipo && (
            <p id="ocorrencia-tipo-erro" className="mt-1.5 text-apoio text-erro">
              {erros.tipo}
            </p>
          )}
        </fieldset>

        <div className="mt-5 space-y-5">
          <CampoTexto
            id="ocorrencia-titulo"
            rotulo="Título *"
            ajuda="Uma frase curta. Ex.: «Enxada com cabo rachado»."
            erro={erros.titulo}
            valor={valores.titulo}
            aoMudar={(titulo) => aoMudar({ titulo })}
            maximo={LIMITES.TITULO_MAX}
            disabled={desativado}
          />
          <AreaTexto
            id="ocorrencia-descricao"
            rotulo="Descrição *"
            ajuda="O que aconteceu, onde exatamente e desde quando."
            erro={erros.descricao}
            valor={valores.descricao}
            aoMudar={(descricao) => aoMudar({ descricao })}
            maximo={LIMITES.DESCRICAO_MAX}
            linhas={5}
            disabled={desativado}
          />
        </div>

        {/* A urgência: três botões com cor, do menos ao mais urgente */}
        <fieldset className="mt-5 min-w-0" aria-describedby={erros.urgencia ? 'ocorrencia-urgencia-erro' : undefined}>
          <legend className="mb-2 text-sm font-semibold">Urgência *</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {Object.entries(URGENCIAS).map(([valor, u]) => {
              const escolhido = valores.urgencia === valor;
              return (
                <label key={valor} className="cursor-pointer">
                  <input
                    type="radio"
                    name="ocorrencia-urgencia"
                    value={valor}
                    checked={escolhido}
                    onChange={() => aoMudar({ urgencia: valor })}
                    disabled={desativado}
                    className="peer sr-only"
                  />
                  <span
                    className={`flex h-full items-start gap-2 rounded-controle border p-3 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-principal ${
                      escolhido ? u.escolhido : erros.urgencia ? 'border-erro/50 hover:border-principal' : 'border-contorno hover:border-principal'
                    }`}
                  >
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${escolhido ? 'border-current bg-current' : 'border-contorno'}`}>
                      {escolhido && <IconeVisto className="h-3 w-3 text-superficie" />}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{u.texto}</span>
                      <span className={`block text-apoio ${escolhido ? '' : 'text-secundario'}`}>{u.ajuda}</span>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {erros.urgencia && (
            <p id="ocorrencia-urgencia-erro" className="mt-1.5 text-apoio text-erro">
              {erros.urgencia}
            </p>
          )}
        </fieldset>

        <div className="mt-5">
          <CampoFoto valor={valores.foto} aoMudar={(foto) => aoMudar({ foto })} erro={erros.foto} desativado={desativado} />
        </div>
      </section>
    </div>
  );
}

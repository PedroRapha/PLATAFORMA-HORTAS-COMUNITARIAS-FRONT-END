// src/components/espacos/CartaoZona.jsx
// Uma zona comum. Todos veem o nome, a descrição e as CONDIÇÕES DE UTILIZAÇÃO (RF032, RF034);
// quem gere vê também quantas tarefas e ocorrências tem, e os botões Editar e Arquivar/Reativar.
import { useState } from 'react';
import { IconeZona, IconeRegras, IconeEditar, IconeArquivar, IconeReativar, IconeTarefa, IconeAviso } from './IconesEspacos.jsx';

// Condições com mais linhas do que isto ficam recolhidas, com "Ver todas"
const LINHAS_VISIVEIS = 4;

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export default function CartaoZona({ zona, podeGerir, aoEditar, aoArquivar, aoReativar }) {
  const [expandido, setExpandido] = useState(false);

  // "Uma regra por linha": cada linha das condições vira um ponto da lista
  const regras = (zona.condicoesUtilizacao ?? '')
    .split('\n')
    .map((linha) => linha.trim())
    .filter(Boolean);
  const temMais = regras.length > LINHAS_VISIVEIS;
  const visiveis = expandido ? regras : regras.slice(0, LINHAS_VISIVEIS);
  const idRegras = `regras-zona-${zona.id}`;

  return (
    <article
      aria-label={`${zona.nome}${zona.ativo ? '' : ', arquivada'}`}
      className={`flex h-full flex-col rounded-cartao border border-contorno bg-superficie p-4 transition-shadow hover:shadow-md sm:p-5 ${
        zona.ativo ? '' : 'bg-fundo'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-controle ${
            zona.ativo ? 'bg-suave text-principal' : 'bg-contorno/60 text-secundario'
          }`}
        >
          <IconeZona />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-semibold ${zona.ativo ? '' : 'text-secundario'}`}>{zona.nome}</h3>
            {!zona.ativo && (
              <span className="rounded-full border border-contorno bg-superficie px-2 py-0.5 text-apoio font-medium text-secundario">
                Arquivada
              </span>
            )}
          </div>
          {zona.descricao && <p className="mt-1 whitespace-pre-line text-sm text-secundario">{zona.descricao}</p>}
        </div>
      </div>

      {/* ---------- Condições de utilização ---------- */}
      {regras.length > 0 ? (
        <div className="mt-4 rounded-controle bg-fundo p-3">
          <p className="flex items-center gap-1.5 text-apoio font-semibold uppercase tracking-wide text-secundario">
            <IconeRegras className="h-4 w-4" />
            Condições de utilização
          </p>
          <ul id={idRegras} className="mt-2 space-y-1.5 text-sm">
            {visiveis.map((regra, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-principal/60" />
                <span>{regra}</span>
              </li>
            ))}
          </ul>
          {temMais && (
            <button
              type="button"
              onClick={() => setExpandido((e) => !e)}
              aria-expanded={expandido}
              aria-controls={idRegras}
              className="mt-2 text-sm font-semibold text-principal hover:underline"
            >
              {expandido ? 'Ver menos' : `Ver todas (${regras.length})`}
            </button>
          )}
        </div>
      ) : (
        podeGerir &&
        zona.ativo && (
          // Só quem gere vê este aviso: ajuda a não esquecer as regras
          <button
            type="button"
            onClick={() => aoEditar(zona)}
            className="mt-4 flex w-full items-center gap-2 rounded-controle border border-dashed border-aviso/50 bg-aviso-fundo/60 p-3 text-left text-sm text-texto hover:bg-aviso-fundo"
          >
            <IconeAviso className="h-4 w-4 shrink-0 text-aviso" />
            <span>
              Sem condições de utilização. <span className="font-semibold text-principal">Adicionar</span>
            </span>
          </button>
        )
      )}

      {/* ---------- Gestão ---------- */}
      {podeGerir && (
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-contorno pt-3">
            {zona.utilizacao ? (
              <p className="flex items-center gap-1.5 text-apoio text-secundario">
                <IconeTarefa className="h-4 w-4" />
                {plural(zona.utilizacao.tarefas, 'tarefa', 'tarefas')} · {plural(zona.utilizacao.ocorrencias, 'ocorrência', 'ocorrências')}
              </p>
            ) : (
              <span />
            )}
            <div className="flex gap-1">
              {zona.ativo && (
                <BotaoAcao Icone={IconeEditar} texto="Editar" aoClicar={() => aoEditar(zona)} />
              )}
              {zona.ativo ? (
                <BotaoAcao Icone={IconeArquivar} texto="Arquivar" aoClicar={() => aoArquivar(zona)} />
              ) : (
                <BotaoAcao Icone={IconeReativar} texto="Reativar" aoClicar={() => aoReativar(zona)} destaque />
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

// Um botão pequeno de ação, com ícone e texto (o texto é o que o leitor de ecrã anuncia)
export function BotaoAcao({ Icone, texto, aoClicar, destaque = false, perigo = false, ...props }) {
  const cor = perigo
    ? 'text-erro hover:bg-erro-fundo'
    : destaque
      ? 'text-principal hover:bg-suave'
      : 'text-secundario hover:bg-suave hover:text-texto';
  return (
    <button
      type="button"
      onClick={aoClicar}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-controle px-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal disabled:cursor-not-allowed disabled:opacity-40 ${cor}`}
      {...props}
    >
      <Icone className="h-4 w-4" />
      {texto}
    </button>
  );
}

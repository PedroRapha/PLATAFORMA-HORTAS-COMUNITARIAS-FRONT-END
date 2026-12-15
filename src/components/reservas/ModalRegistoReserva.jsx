// src/components/reservas/ModalRegistoReserva.jsx
// O Gestor confirma o LEVANTAMENTO (RF066) ou a DEVOLUÇÃO (RF067) de uma reserva.
// Os dois são iguais: por recurso, a quantidade, o estado de conservação e observações.
// Na devolução mostra-se, enquanto se preenche, o atraso e os pontos que vão sair (RF070).
//
// Props:
//   modo: "levantamento" | "devolucao"
//   reserva: null → fechado
//   aoConfirmar(dados): async → { ok: true, dados, mensagem } ou { ok: false, mensagem?, problemas?, erros? }
//   aoFechar, aoConcluir(mensagem): depois de correr bem (a página recarrega e mostra a mensagem)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../zonasRecursos/JanelaModal.jsx';
import IconeDaCategoria from '../zonasRecursos/IconeDaCategoria.js';
import { Segmentado } from '../zonasRecursos/FiltrosEspacos.jsx';
import { classesInput } from '../gerais/CamposFormulario.jsx';
import { IconeEntrega, IconeRecolha, IconeRelogio, IconeVisto } from './IconesReservas.jsx';
import {
  ANTECEDENCIA_LEVANTAMENTO_MIN,
  CONSERVACAO,
  formatarDataHora,
  formatarPeriodo,
  minutosDeAtraso,
  paraDataHoraLocal,
  textoMinutos,
  tempoAte,
} from './formatosReserva.js';

const UM_MINUTO = 60 * 1000;
const MAX_OBSERVACOES = 300;

// Converte a resposta da API ({ ok, status, corpo }) no que o modal espera (as páginas usam-na)
export const lerRespostaRegisto = ({ ok, corpo }) =>
  ok
    ? { ok: true, dados: corpo.dados, mensagem: corpo.mensagem }
    : {
        ok: false,
        // Os erros do Zod no "linhas" vêm em corpo.erros.linhas (ex.: "O mesmo recurso aparece mais do que uma vez.")
        mensagem: corpo.mensagem ?? corpo.erros?.linhas?.[0] ?? 'Não foi possível fazer o registo.',
        problemas: corpo.dados?.problemas,
        erros: corpo.erros,
      };

export default function ModalRegistoReserva({ modo, reserva, aoFechar, aoConfirmar, aoConcluir }) {
  const [aEnviar, setAEnviar] = useState(false);
  const levantamento = modo === 'levantamento';

  return (
    <JanelaModal
      aberto={Boolean(reserva)}
      aoFechar={aoFechar}
      titulo={`${levantamento ? 'Registar levantamento' : 'Registar devolução'} · ${reserva?.referencia ?? ''}`}
      descricao={reserva && `${reserva.utilizador?.nomeCompleto ?? ''} · ${formatarPeriodo(reserva.dataInicio, reserva.dataFim)}`}
      Icone={levantamento ? IconeEntrega : IconeRecolha}
      largura="max-w-2xl"
      bloqueado={aEnviar}
    >
      {reserva && (
        <Formulario
          modo={modo}
          reserva={reserva}
          aEnviar={aEnviar}
          setAEnviar={setAEnviar}
          aoFechar={aoFechar}
          aoConfirmar={aoConfirmar}
          aoConcluir={aoConcluir}
        />
      )}
    </JanelaModal>
  );
}

function Formulario({ modo, reserva, aEnviar, setAEnviar, aoFechar, aoConfirmar, aoConcluir }) {
  const levantamento = modo === 'levantamento';

  // Os recursos a registar e quantos, no máximo, de cada um:
  //   levantamento → os reservados · devolução → só os levados, até ao que levou
  const itens = levantamento ? reserva.itens : reserva.itens.filter((i) => (i.quantidadeLevantada ?? 0) > 0);
  const limiteDe = (item) => (levantamento ? item.quantidade : item.quantidadeLevantada);

  // Uma linha por recurso: começa com a quantidade toda e SEM estado (o Gestor tem de olhar para o recurso)
  const [linhas, setLinhas] = useState(() =>
    Object.fromEntries(itens.map((i) => [i.idRecurso, { quantidade: limiteDe(i), estado: '', observacoes: '' }])),
  );
  const [quando, setQuando] = useState('agora'); // "agora" | "outra"
  const [dataHoraLocal, setDataHoraLocal] = useState('');
  const [erros, setErros] = useState({ linhas: {} });
  const [resultado, setResultado] = useState(null); // a devolução registada (o ecrã final)

  // "Agora" anda: o atraso calculado acompanha o relógio (atualiza a cada 30 s)
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 30 * 1000);
    return () => clearInterval(t);
  }, []);

  // A hora mais cedo aceite (igual ao back-end)
  const minimo = levantamento
    ? new Date(new Date(reserva.dataInicio).getTime() - ANTECEDENCIA_LEVANTAMENTO_MIN * UM_MINUTO)
    : new Date(reserva.dataLevantamento);

  // O momento que vai ser registado
  const momento = quando === 'agora' ? new Date(agora) : dataHoraLocal ? new Date(dataHoraLocal) : null;

  // Muda um campo de uma linha e apaga o erro desse campo
  const mudarLinha = (idRecurso, alteracoes) => {
    setLinhas((atuais) => ({ ...atuais, [idRecurso]: { ...atuais[idRecurso], ...alteracoes } }));
    setErros((e) => ({ ...e, geral: '', linhas: { ...e.linhas, [idRecurso]: undefined } }));
  };

  // Atalho: tudo o que tem unidades fica "Bom" (o caso mais comum, num só clique)
  const tudoBom = () => {
    setLinhas((atuais) =>
      Object.fromEntries(Object.entries(atuais).map(([id, l]) => [id, l.quantidade > 0 ? { ...l, estado: 'BOM' } : l])),
    );
    setErros((e) => ({ ...e, linhas: {} }));
  };

  // As mesmas regras do back-end, para mostrar o erro no sítio certo antes de enviar
  const validar = () => {
    const encontrados = { linhas: {} };

    if (quando === 'outra') {
      if (!momento) encontrados.dataHora = 'Indique a data e a hora.';
      else if (momento.getTime() > Date.now() + UM_MINUTO) encontrados.dataHora = 'A data e hora não podem ser no futuro.';
      else if (momento < minimo)
        encontrados.dataHora = levantamento
          ? `O levantamento só pode ser registado a partir de ${formatarDataHora(minimo)}.`
          : `A devolução não pode ser antes do levantamento (${formatarDataHora(minimo)}).`;
      else if (levantamento && momento >= new Date(reserva.dataFim)) encontrados.dataHora = 'Essa hora é depois do fim da reserva.';
    }

    for (const item of itens) {
      const l = linhas[item.idRecurso];
      const e = {};
      if (l.quantidade > 0 && !l.estado) e.estado = 'Escolha o estado de conservação.';
      if (l.estado === 'DANIFICADO' && l.quantidade > 0 && !l.observacoes.trim()) e.observacoes = 'Descreva os danos.';
      if (Object.keys(e).length) encontrados.linhas[item.idRecurso] = e;
    }

    if (levantamento && itens.every((i) => linhas[i.idRecurso].quantidade === 0)) {
      encontrados.geral = 'Indique pelo menos uma unidade levantada. Se a pessoa não levou nada, cancele a reserva.';
    }
    return encontrados;
  };

  const enviar = async () => {
    const encontrados = validar();
    const temErros = encontrados.dataHora || encontrados.geral || Object.keys(encontrados.linhas).length;
    if (temErros) return setErros(encontrados);

    const dados = {
      ...(quando === 'outra' && { dataHora: momento.toISOString() }),
      linhas: itens.map((item) => {
        const l = linhas[item.idRecurso];
        return {
          idRecurso: item.idRecurso,
          quantidade: l.quantidade,
          ...(l.quantidade > 0 && { estado: l.estado }),
          ...(l.observacoes.trim() && { observacoes: l.observacoes.trim() }),
        };
      }),
    };

    setAEnviar(true);
    setErros({ linhas: {} });
    try {
      const resposta = await aoConfirmar(dados);
      if (resposta.ok) {
        // A devolução mostra o resumo (atraso, pontos, recursos a rever); o levantamento fecha logo
        if (levantamento) aoConcluir(resposta.mensagem);
        else setResultado(resposta);
        return;
      }
      // Os erros da API: por recurso (problemas), por campo (erros) ou gerais (mensagem)
      const porRecurso = {};
      for (const p of resposta.problemas ?? []) porRecurso[p.idRecurso] = { quantidade: p.mensagem };
      setErros({
        geral: resposta.problemas?.length ? 'Reveja os recursos assinalados.' : resposta.mensagem,
        dataHora: resposta.erros?.dataHora?.[0],
        linhas: porRecurso,
      });
    } catch {
      setErros({ linhas: {}, geral: 'Não foi possível ligar ao servidor. Verifique a sua ligação.' });
    } finally {
      setAEnviar(false);
    }
  };

  if (resultado) return <ResultadoDevolucao reserva={reserva} resultado={resultado} aoFechar={() => aoConcluir(resultado.mensagem)} />;

  const comUnidades = itens.filter((i) => linhas[i.idRecurso].quantidade > 0);
  const semEstado = comUnidades.filter((i) => !linhas[i.idRecurso].estado).length;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        enviar();
      }}
    >
      {/* ---------- Quando ---------- */}
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{levantamento ? 'Quando foi levantado' : 'Quando foi devolvido'}</legend>
        <div className="flex flex-wrap items-center gap-3">
          <Segmentado
            rotulo="Momento do registo"
            opcoes={[
              { valor: 'agora', texto: 'Agora' },
              { valor: 'outra', texto: 'Outra hora' },
            ]}
            valor={quando}
            aoMudar={(v) => {
              setQuando(v);
              setErros((e) => ({ ...e, dataHora: '' }));
              // Ao escolher "Outra hora", começa no momento atual (só se ajustam os minutos)
              if (v === 'outra' && !dataHoraLocal) setDataHoraLocal(paraDataHoraLocal(new Date()));
            }}
          />
          {quando === 'agora' ? (
            <span className="flex items-center gap-1.5 text-sm text-secundario">
              <IconeRelogio className="h-4 w-4" />
              {formatarDataHora(agora)}
            </span>
          ) : (
            <div>
              <label htmlFor="registo-data-hora" className="sr-only">
                Data e hora
              </label>
              <input
                id="registo-data-hora"
                type="datetime-local"
                value={dataHoraLocal}
                min={paraDataHoraLocal(minimo)}
                max={paraDataHoraLocal(new Date())}
                onChange={(e) => {
                  setDataHoraLocal(e.target.value);
                  setErros((x) => ({ ...x, dataHora: '' }));
                }}
                aria-invalid={Boolean(erros.dataHora) || undefined}
                aria-describedby={erros.dataHora ? 'registo-data-hora-erro' : undefined}
                className={`${classesInput(erros.dataHora)} w-auto`}
              />
            </div>
          )}
        </div>
        {erros.dataHora && (
          <p id="registo-data-hora-erro" className="mt-1.5 text-apoio text-erro">
            {erros.dataHora}
          </p>
        )}
      </fieldset>

      {/* ---------- O prazo: no levantamento, um lembrete; na devolução, o atraso e os pontos ---------- */}
      <div className="mt-4">
        {levantamento ? (
          <AvisoLevantamento reserva={reserva} momento={momento} />
        ) : (
          <PrevisaoAtraso reserva={reserva} momento={momento} />
        )}
      </div>

      {/* ---------- Os recursos ---------- */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Recursos</h3>
          <p className="text-apoio text-secundario">
            {levantamento ? 'Confirme quantos levou e em que estado saíram.' : 'Confirme quantos voltaram e em que estado.'}
          </p>
        </div>
        {semEstado > 0 && (
          <button type="button" onClick={tudoBom} className="inline-flex min-h-9 items-center gap-1.5 rounded-controle px-2.5 text-sm font-semibold text-principal hover:bg-suave">
            <IconeVisto className="h-4 w-4" />
            Tudo em bom estado
          </button>
        )}
      </div>

      <ul className="mt-3 space-y-3">
        {itens.map((item) => (
          <LinhaRegisto
            key={item.idRecurso}
            modo={modo}
            item={item}
            limite={limiteDe(item)}
            linha={linhas[item.idRecurso]}
            erros={erros.linhas[item.idRecurso] ?? {}}
            aoMudar={(alteracoes) => mudarLinha(item.idRecurso, alteracoes)}
            desativado={aEnviar}
          />
        ))}
      </ul>

      {erros.geral && (
        <p role="alert" className="mt-4 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erros.geral}
        </p>
      )}

      <RodapeModal>
        <button type="button" onClick={aoFechar} disabled={aEnviar} className="botao-secundario">
          Voltar
        </button>
        <BotaoEnviar
          aEnviar={aEnviar}
          texto={levantamento ? 'Confirmar levantamento' : 'Confirmar devolução'}
          textoAEnviar="A registar…"
        />
      </RodapeModal>
    </form>
  );
}

/* ------------------------------------------------------------------
   Uma linha: o recurso, a quantidade, o estado e as observações
   ------------------------------------------------------------------ */

function LinhaRegisto({ modo, item, limite, linha, erros, aoMudar, desativado }) {
  const levantamento = modo === 'levantamento';
  const id = `registo-${item.idRecurso}`;
  const falta = limite - linha.quantidade;
  // As observações abrem sozinhas quando fazem falta (danos ou unidades em falta na devolução)
  const [verObservacoes, setVerObservacoes] = useState(Boolean(linha.observacoes));
  const pedeObservacoes = linha.estado === 'DANIFICADO' || (!levantamento && falta > 0);
  const mostrarObservacoes = verObservacoes || pedeObservacoes;
  const temErro = Object.keys(erros).some((c) => erros[c]);

  return (
    <li className={`rounded-controle border p-3 sm:p-4 ${temErro ? 'border-erro/50' : 'border-contorno'}`}>
      <div className="flex items-center gap-3">
        <IconeDaCategoria categoria={item.categoria} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug">{item.nome}</p>
          <p className="text-apoio text-secundario">
            {levantamento ? (
              `${item.quantidade} ${item.quantidade === 1 ? 'reservada' : 'reservadas'}`
            ) : (
              <>
                Levou {item.quantidadeLevantada}
                {item.estadoLevantamento && ` · saiu em estado «${CONSERVACAO[item.estadoLevantamento].texto.toLowerCase()}»`}
              </>
            )}
          </p>
        </div>
        <Quantidade
          id={`${id}-quantidade`}
          nome={item.nome}
          valor={linha.quantidade}
          maximo={limite}
          desativado={desativado}
          aoMudar={(quantidade) => aoMudar(quantidade === 0 ? { quantidade, estado: '' } : { quantidade })}
        />
      </div>

      {erros.quantidade && <p className="mt-2 text-apoio text-erro">{erros.quantidade}</p>}

      {/* O que significa ficar com menos do que o máximo */}
      {falta > 0 && (
        <p className={`mt-2 text-apoio ${levantamento ? 'text-secundario' : 'text-aviso'}`}>
          {levantamento
            ? linha.quantidade === 0
              ? 'Não levou nenhuma: as unidades voltam a ficar livres.'
              : `${falta} por levantar: ${falta === 1 ? 'volta' : 'voltam'} a ficar ${falta === 1 ? 'livre' : 'livres'}.`
            : linha.quantidade === 0
              ? 'Não devolveu nenhuma. Descreva o que aconteceu.'
              : `${falta === 1 ? 'Falta 1 unidade' : `Faltam ${falta} unidades`}. Descreva o que aconteceu.`}
        </p>
      )}

      {/* O estado de conservação: só se houver unidades */}
      {linha.quantidade > 0 && (
        <fieldset className="mt-3" aria-describedby={erros.estado ? `${id}-estado-erro` : undefined}>
          <legend className="sr-only">Estado de conservação de {item.nome}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CONSERVACAO).map(([valor, { texto, classes }]) => (
              <label key={valor} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-estado`}
                  value={valor}
                  checked={linha.estado === valor}
                  onChange={() => aoMudar({ estado: valor })}
                  disabled={desativado}
                  className="peer sr-only"
                />
                <span
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-principal ${
                    linha.estado === valor ? `border-transparent font-semibold ${classes}` : 'border-contorno text-secundario hover:border-principal hover:text-texto'
                  }`}
                >
                  {linha.estado === valor && <IconeVisto className="h-3.5 w-3.5" />}
                  {texto}
                </span>
              </label>
            ))}
          </div>
          {erros.estado && (
            <p id={`${id}-estado-erro`} className="mt-1.5 text-apoio text-erro">
              {erros.estado}
            </p>
          )}
        </fieldset>
      )}

      {/* As observações: escondidas até fazerem falta (ou até se pedirem) */}
      {mostrarObservacoes ? (
        <div className="mt-3">
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <label htmlFor={`${id}-observacoes`} className="text-apoio font-semibold">
              {linha.estado === 'DANIFICADO' ? 'Danos' : 'Observações'}
              {linha.estado !== 'DANIFICADO' && <span className="font-normal text-secundario"> (opcional)</span>}
            </label>
            <span className="text-apoio tabular-nums text-secundario">
              {linha.observacoes.length}/{MAX_OBSERVACOES}
            </span>
          </div>
          <textarea
            id={`${id}-observacoes`}
            rows={2}
            maxLength={MAX_OBSERVACOES}
            value={linha.observacoes}
            onChange={(e) => aoMudar({ observacoes: e.target.value })}
            disabled={desativado}
            aria-invalid={Boolean(erros.observacoes) || undefined}
            aria-describedby={erros.observacoes ? `${id}-observacoes-erro` : undefined}
            placeholder={linha.estado === 'DANIFICADO' ? 'Ex.: cabo rachado junto à lâmina.' : 'Ex.: veio sem a capa de proteção.'}
            className={classesInput(erros.observacoes)}
          />
          {erros.observacoes && (
            <p id={`${id}-observacoes-erro`} className="mt-1 text-apoio text-erro">
              {erros.observacoes}
            </p>
          )}
        </div>
      ) : (
        <button type="button" onClick={() => setVerObservacoes(true)} className="mt-2 text-apoio font-semibold text-principal hover:underline">
          + Acrescentar observação
        </button>
      )}
    </li>
  );
}

// − 2 + (de 0 até ao máximo)
function Quantidade({ id, nome, valor, maximo, aoMudar, desativado }) {
  const botao =
    'h-10 w-10 border border-contorno bg-superficie text-lg text-secundario hover:bg-suave disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <div className="flex shrink-0 items-center" role="group" aria-label={`Quantidade de ${nome}`}>
      <button type="button" onClick={() => aoMudar(valor - 1)} disabled={desativado || valor <= 0} aria-label="Menos uma" className={`${botao} rounded-l-controle border-r-0`}>
        −
      </button>
      <output id={id} aria-live="polite" className="flex h-10 w-12 items-center justify-center border border-contorno bg-superficie text-sm font-semibold tabular-nums">
        {valor}
        <span className="text-apoio font-normal text-secundario">/{maximo}</span>
      </output>
      <button type="button" onClick={() => aoMudar(valor + 1)} disabled={desativado || valor >= maximo} aria-label="Mais uma" className={`${botao} rounded-r-controle border-l-0`}>
        +
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------
   Os avisos do prazo
   ------------------------------------------------------------------ */

// Levantamento: antecipado, dentro do período, ou quanto falta para acabar
function AvisoLevantamento({ reserva, momento }) {
  if (!momento) return null;
  const inicio = new Date(reserva.dataInicio);
  const fim = new Date(reserva.dataFim);
  const texto =
    momento < inicio
      ? `Levantamento antecipado: a reserva começa ${tempoAte(reserva.dataInicio)}.`
      : `A devolução tem de ser feita até ${formatarDataHora(fim)}. Depois disso, cada minuto de atraso desconta 1 ponto.`;
  return (
    <p className="flex items-start gap-2 rounded-controle bg-fundo px-3 py-2.5 text-sm text-secundario">
      <IconeRelogio className="mt-0.5 h-4 w-4 shrink-0" />
      {texto}
    </p>
  );
}

// Devolução: "No prazo" (verde) ou "47 min de atraso → −47 pontos" (vermelho), calculado ao vivo
function PrevisaoAtraso({ reserva, momento }) {
  if (!momento) return null;
  const atraso = minutosDeAtraso(reserva.dataFim, momento);
  const saldo = reserva.utilizador?.saldo ?? 100;
  const nome = reserva.utilizador?.nomeCompleto?.split(' ')[0] ?? 'da pessoa';

  if (atraso === 0) {
    return (
      <p className="flex items-start gap-2 rounded-controle border border-sucesso/30 bg-sucesso-fundo px-3 py-2.5 text-sm text-sucesso" aria-live="polite">
        <IconeVisto className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong className="font-semibold">Dentro do prazo.</strong> O prazo termina a {formatarDataHora(reserva.dataFim)}: não há pontos a descontar.
        </span>
      </p>
    );
  }

  const descontados = Math.min(atraso, saldo);
  return (
    <div className="rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro" aria-live="polite">
      <p className="flex items-start gap-2">
        <IconeRelogio className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong className="font-semibold">{textoMinutos(atraso)} de atraso</strong> (o prazo era {formatarDataHora(reserva.dataFim)}).
        </span>
      </p>
      {/* A conta, para o Gestor perceber o que vai acontecer antes de confirmar */}
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 pl-6">
        <span className="text-2xl font-semibold tabular-nums">−{descontados}</span>
        <span>
          {descontados === 1 ? 'ponto' : 'pontos'} · saldo de {nome}: <span className="tabular-nums">{saldo}</span> →{' '}
          <strong className="font-semibold tabular-nums">{saldo - descontados}</strong>
        </span>
      </p>
      {saldo === 0 ? (
        <p className="mt-1 pl-6 text-apoio">O saldo já está a 0: não há pontos a tirar, mas o atraso recomeça a contagem dos 30 dias.</p>
      ) : (
        descontados < atraso && <p className="mt-1 pl-6 text-apoio">O saldo não desce abaixo de 0.</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
   Depois de registar a devolução: o resumo
   ------------------------------------------------------------------ */

function ResultadoDevolucao({ reserva, resultado, aoFechar }) {
  const { atrasoMinutos, pontosDescontados, saldo, aRever = [] } = resultado.dados;
  const recursos = reserva.itens.filter((i) => aRever.includes(i.idRecurso));

  return (
    <div>
      <div className={`flex items-start gap-3 rounded-controle border px-4 py-3 ${atrasoMinutos > 0 ? 'border-erro/30 bg-erro-fundo text-erro' : 'border-sucesso/30 bg-sucesso-fundo text-sucesso'}`} role="status">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-current/10">
          <IconeVisto className="h-4 w-4" />
        </span>
        <div className="text-sm">
          <p className="font-semibold">Devolução registada.</p>
          <p className="mt-0.5">
            {atrasoMinutos > 0
              ? `${textoMinutos(atrasoMinutos)} de atraso: −${pontosDescontados} ${pontosDescontados === 1 ? 'ponto' : 'pontos'}. Saldo atual: ${saldo}.`
              : 'Dentro do prazo, sem pontos descontados.'}{' '}
            {reserva.utilizador?.nomeCompleto?.split(' ')[0]} recebeu uma notificação.
          </p>
        </div>
      </div>

      {/* Recursos que voltaram danificados ou em falta: talvez não possam ser reservados (RF059) */}
      {recursos.length > 0 && (
        <div className="mt-4 rounded-controle border border-aviso/40 bg-aviso-fundo p-4 text-sm">
          <p className="font-semibold text-aviso">A rever</p>
          <ul className="mt-2 space-y-1">
            {recursos.map((r) => (
              <li key={r.idRecurso} className="flex items-center gap-2">
                <IconeDaCategoria categoria={r.categoria} tamanho="sm" />
                {r.nome}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-secundario">
            Voltaram danificados ou em falta. Se não puderem ser usados, registe uma indisponibilidade para não serem reservados.
          </p>
          <Link to={`/hortas/${reserva.horta.id}/zonas-recursos?separador=recursos`} className="mt-2 inline-flex font-semibold text-principal hover:underline">
            Ir para os recursos →
          </Link>
        </div>
      )}

      <RodapeModal>
        <button type="button" onClick={aoFechar} className="botao-principal">
          Concluir
        </button>
      </RodapeModal>
    </div>
  );
}

// src/components/espacos/FormularioIndisponibilidade.jsx
// Registar ou editar um período de indisponibilidade de um recurso (RF059).
//
// Usa o CalendarioIntervalo do colega. Os dias em que já não sobra nenhuma unidade
// aparecem riscados (×). A quantidade mostra o máximo que ainda cabe no período escolhido.
// O servidor confirma sempre tudo de novo, incluindo as reservas, que aqui não se veem.
import { useMemo, useState } from 'react';
import { RodapeModal, BotaoEnviar } from '../gerais/JanelaModal.jsx';
import { Campo, Contador, ligarAjuda } from './CamposEspacos.jsx';
import { classesInput } from '../gerais/CamposFormulario.jsx';
// ⚠️ O calendário do colega: ajustem o caminho para a pasta onde ele está
import CalendarioIntervalo from '../gerais/CalendarioIntervalo.jsx';
import {
  hojeLisboa,
  soData,
  mostrarData,
  ocupacaoPorDia,
  periodosSemUnidades,
  maximoNoPeriodo,
} from './formatosIndisponibilidade.js';
import {
  criarIndisponibilidadeRecurso,
  atualizarIndisponibilidadeRecurso,
} from '../../services/indisponibilidade.service.js';

const LIMITE_MOTIVO = 500;

// Motivos frequentes: um clique preenche o campo (pode-se escrever outro)
const MOTIVOS_RAPIDOS = ['Em reparação', 'Manutenção programada', 'Avariado', 'Emprestado a outra horta', 'Perdido ou roubado'];

export default function FormularioIndisponibilidade({
  recurso,
  existente,
  indisponibilidades,
  aoVoltar,
  aoGuardado,
  aoSessaoExpirada,
}) {
  const hoje = hojeLisboa();
  const total = recurso.quantidade;

  const [valores, setValores] = useState({
    dataInicio: existente ? soData(existente.dataInicio) : '',
    dataFim: existente ? soData(existente.dataFim) : '',
    quantidade: existente?.quantidade ?? 1,
    motivo: existente?.motivo ?? '',
  });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [reservasEmConflito, setReservasEmConflito] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  // As unidades já indisponíveis em cada dia (sem contar com a que está a ser editada)
  const porDia = useMemo(
    () => ocupacaoPorDia(indisponibilidades, existente?.id),
    [indisponibilidades, existente],
  );
  const diasSemUnidades = useMemo(() => periodosSemUnidades(porDia, total), [porDia, total]);
  const maximo = maximoNoPeriodo(porDia, valores.dataInicio, valores.dataFim, total);

  // Um período novo não pode começar no passado. Ao editar um que já está a decorrer,
  // o primeiro dia (já passado) tem de continuar a poder ser escolhido.
  const dataMinima = existente && soData(existente.dataInicio) < hoje ? soData(existente.dataInicio) : hoje;

  const mudar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    setReservasEmConflito(null);
  };

  const somar = (passo) =>
    mudar('quantidade', Math.min(maximo || total, Math.max(1, Number(valores.quantidade || 0) + passo)));

  const guardar = async () => {
    setErroGeral('');
    setReservasEmConflito(null);

    const novosErros = {};
    if (!valores.dataInicio || !valores.dataFim) novosErros.periodo = 'Escolha no calendário o primeiro e o último dia.';
    const quantidade = Number(valores.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) novosErros.quantidade = 'Indique um número inteiro, a partir de 1.';
    else if (quantidade > maximo) novosErros.quantidade = `Neste período só pode marcar até ${maximo}.`;
    if (valores.motivo.trim().length < 3) novosErros.motivo = 'Indique o motivo (pelo menos 3 caracteres).';
    if (Object.keys(novosErros).length > 0) return setErros(novosErros);

    const dados = {
      idRecurso: recurso.id,
      quantidade,
      dataInicio: valores.dataInicio,
      dataFim: valores.dataFim,
      motivo: valores.motivo.trim(),
    };

    setAEnviar(true);
    try {
      const { ok, status, corpo } = existente
        ? await atualizarIndisponibilidadeRecurso(existente.id, dados)
        : await criarIndisponibilidadeRecurso(dados);

      if (status === 401) return aoSessaoExpirada();
      if (ok) return aoGuardado(existente ? 'Alterações guardadas.' : 'Indisponibilidade registada.');

      // Reservas que deixariam de ter unidades: mostra quais são
      if (corpo.codigo === 'CONFLITO_RESERVAS') {
        setReservasEmConflito(corpo.dados);
        return;
      }

      // Erros por campo (ex.: quantidade acima do que cabe) e a mensagem geral
      const porCampo = Object.fromEntries(Object.entries(corpo.erros ?? {}).map(([c, l]) => [c, l?.[0]]));
      if (porCampo.dataInicio || porCampo.dataFim) porCampo.periodo = porCampo.dataInicio ?? porCampo.dataFim;
      setErros(porCampo);
      setErroGeral(corpo.mensagem ?? (corpo.erros ? '' : 'Não foi possível guardar.'));
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <div className="grid gap-6 md:grid-cols-[auto_1fr]">
        {/* ---------- O período ---------- */}
        <div>
          <CalendarioIntervalo
            key={existente?.id ?? 'novo'}
            inicio={valores.dataInicio}
            fim={valores.dataFim}
            hoje={hoje}
            dataMinima={dataMinima}
            periodosImpedidos={diasSemUnidades}
            desativado={aEnviar}
            aoSelecionar={(dataInicio, dataFim) => {
              setValores((v) => ({ ...v, dataInicio, dataFim }));
              setErros((e) => ({ ...e, periodo: undefined }));
              setReservasEmConflito(null);
            }}
          />
          {erros.periodo && <p className="mt-1.5 text-apoio text-erro">{erros.periodo}</p>}
          {diasSemUnidades.length > 0 && (
            <p className="mt-2 max-w-sm text-apoio text-secundario">
              Além dos dias que já passaram, os dias com × já não têm unidades livres.
            </p>
          )}
        </div>

        {/* ---------- Quantidade e motivo ---------- */}
        <div className="space-y-5">
          <Campo
            id="indisp-quantidade"
            rotulo="Unidades indisponíveis"
            erro={erros.quantidade}
            ajuda={
              valores.dataInicio && valores.dataFim
                ? maximo === total
                  ? `Neste período pode marcar até ${total} (todas).`
                  : `Neste período já há unidades indisponíveis: pode marcar até ${maximo} de ${total}.`
                : `O recurso tem ${total} ${total === 1 ? 'unidade' : 'unidades'}.`
            }
          >
            <div className="flex">
              <button
                type="button"
                onClick={() => somar(-1)}
                aria-label="Menos uma"
                disabled={aEnviar || Number(valores.quantidade) <= 1}
                className="min-h-11 w-11 rounded-l-controle border border-r-0 border-contorno bg-fundo text-lg text-secundario hover:bg-suave disabled:opacity-40"
              >
                −
              </button>
              <input
                id="indisp-quantidade"
                type="number"
                inputMode="numeric"
                min={1}
                max={maximo || total}
                value={valores.quantidade}
                disabled={aEnviar}
                onChange={(e) => mudar('quantidade', e.target.value)}
                className="min-h-11 w-20 border border-contorno bg-superficie text-center text-sm tabular-nums focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
                {...ligarAjuda('indisp-quantidade', erros.quantidade, true)}
              />
              <button
                type="button"
                onClick={() => somar(1)}
                aria-label="Mais uma"
                disabled={aEnviar || Number(valores.quantidade) >= (maximo || total)}
                className="min-h-11 w-11 rounded-r-controle border border-l-0 border-contorno bg-fundo text-lg text-secundario hover:bg-suave disabled:opacity-40"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => mudar('quantidade', maximo || total)}
                disabled={aEnviar}
                className="ml-2 min-h-11 rounded-controle px-3 text-sm font-semibold text-principal hover:bg-suave"
              >
                Todas
              </button>
            </div>
          </Campo>

          <Campo
            id="indisp-motivo"
            rotulo="Motivo"
            erro={erros.motivo}
            contador={<Contador valor={valores.motivo} maximo={LIMITE_MOTIVO} />}
          >
            {/* Motivos rápidos: um clique preenche */}
            <div className="mb-2 flex flex-wrap gap-1.5">
              {MOTIVOS_RAPIDOS.map((texto) => (
                <button
                  key={texto}
                  type="button"
                  disabled={aEnviar}
                  onClick={() => mudar('motivo', texto)}
                  aria-pressed={valores.motivo === texto}
                  className={`rounded-full border px-2.5 py-1 text-apoio transition-colors ${
                    valores.motivo === texto
                      ? 'border-principal bg-suave font-semibold text-principal'
                      : 'border-contorno text-secundario hover:border-principal hover:text-principal'
                  }`}
                >
                  {texto}
                </button>
              ))}
            </div>
            <textarea
              id="indisp-motivo"
              rows={3}
              maxLength={LIMITE_MOTIVO}
              value={valores.motivo}
              disabled={aEnviar}
              onChange={(e) => mudar('motivo', e.target.value)}
              placeholder="Ex.: 2 regadores com o bico partido, na reparação."
              className={`${classesInput(erros.motivo)} resize-y`}
              {...ligarAjuda('indisp-motivo', erros.motivo)}
            />
          </Campo>

          {/* Resumo do que vai ser gravado, em linguagem simples */}
          {valores.dataInicio && valores.dataFim && Number(valores.quantidade) >= 1 && (
            <p className="rounded-controle bg-fundo px-3 py-2.5 text-sm">
              <strong className="font-semibold">{valores.quantidade}</strong> de {total}{' '}
              {total === 1 ? 'unidade' : 'unidades'}{' '}
              {Number(valores.quantidade) === 1 ? 'fica indisponível' : 'ficam indisponíveis'}{' '}
              {valores.dataInicio === valores.dataFim
                ? `no dia ${mostrarData(valores.dataInicio)}`
                : `de ${mostrarData(valores.dataInicio)} a ${mostrarData(valores.dataFim)}`}
              . Nesses dias só se podem reservar as restantes.
            </p>
          )}
        </div>
      </div>

      {/* ---------- Conflito com reservas já feitas ---------- */}
      {reservasEmConflito && (
        <div role="alert" className="mt-5 rounded-controle border border-aviso/40 bg-aviso-fundo p-4 text-sm">
          <p className="font-semibold">Há reservas que deixariam de ter unidades</p>
          <p className="mt-1 text-secundario">
            No dia {mostrarData(reservasEmConflito.dia)} só pode marcar até{' '}
            <strong className="text-texto">{reservasEmConflito.maximo}</strong>{' '}
            {reservasEmConflito.maximo === 1 ? 'unidade' : 'unidades'}. Reduza a quantidade, escolha outro período ou fale
            primeiro com quem reservou:
          </p>
          <ul className="mt-3 space-y-1.5">
            {reservasEmConflito.reservas.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-controle bg-superficie px-3 py-2">
                <span className="font-semibold">{r.nome ?? 'Utilizador'}</span>
                <span className="text-secundario tabular-nums">
                  {r.quantidade} {r.quantidade === 1 ? 'unidade' : 'unidades'} · {mostrarData(r.dataInicio)}
                  {soData(r.dataInicio) !== soData(r.dataFim) && ` – ${mostrarData(r.dataFim)}`}
                </span>
              </li>
            ))}
          </ul>
          {reservasEmConflito.maximo > 0 && (
            <button
              type="button"
              onClick={() => mudar('quantidade', reservasEmConflito.maximo)}
              className="botao-secundario mt-3"
            >
              Usar {reservasEmConflito.maximo} {reservasEmConflito.maximo === 1 ? 'unidade' : 'unidades'}
            </button>
          )}
        </div>
      )}

      {erroGeral && (
        <p role="alert" className="mt-5 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erroGeral}
        </p>
      )}

      <RodapeModal>
        <button type="button" onClick={aoVoltar} disabled={aEnviar} className="botao-secundario">
          Voltar à lista
        </button>
        <BotaoEnviar
          aEnviar={aEnviar}
          texto={existente ? 'Guardar alterações' : 'Registar indisponibilidade'}
          textoAEnviar="A guardar…"
        />
      </RodapeModal>
    </form>
  );
}

// src/components/espacos/ModalIndisponibilidadesRecurso.jsx
// RF059: o Gestor define períodos em que algumas unidades de um recurso não podem ser usadas.
//
// Um só modal com duas vistas:
//   - "lista": quantas unidades estão disponíveis hoje e os períodos marcados (atuais / histórico);
//   - "formulario": registar ou editar um período (calendário do colega, quantidade e motivo).
//
// recurso: null → fechado; um objeto (o recurso da lista) → aberto
// aoAlterar(): avisa a página para atualizar o cartão (o aviso "indisponíveis hoje")
import { useEffect, useState } from 'react';
import JanelaModal from '../gerais/JanelaModal.jsx';
import FormularioIndisponibilidade from './FormularioIndisponibilidade.jsx';
import { BotaoAcao } from './CartaoZona.jsx';
import { IconeMais, IconeEditar, IconeFechar, IconeCalendario } from './IconesEspacos.jsx';
import {
  ESTADOS_INDISPONIBILIDADE,
  estadoDe,
  hojeLisboa,
  mostrarData,
  soData,
} from './formatosIndisponibilidade.js';
import {
  listarIndisponibilidadesDoRecurso,
  cancelarIndisponibilidade,
} from '../../services/indisponibilidade.service.js';

export default function ModalIndisponibilidadesRecurso({ recurso, aoFechar, aoAlterar, aoSessaoExpirada }) {
  const [vista, setVista] = useState('lista'); // 'lista' | { existente: null | objeto }
  const [dados, setDados] = useState(null); // { indisponibilidades, indisponiveisHoje }
  const [aCarregar, setACarregar] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [versao, setVersao] = useState(0);

  const aberto = Boolean(recurso);

  // Cada vez que abre (ou muda de recurso), começa na lista e limpo
  useEffect(() => {
    if (!recurso) return;
    setVista('lista');
    setMensagem('');
    setDados(null);
  }, [recurso]);

  useEffect(() => {
    if (!recurso) return;
    let ativo = true;
    setACarregar(true);
    setErro('');

    // Pede TODAS de uma vez: os separadores "Atuais" e "Histórico" dividem-nas aqui
    listarIndisponibilidadesDoRecurso(recurso.id, 'TODAS')
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return aoSessaoExpirada();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar as indisponibilidades.');
        setDados(corpo.dados);
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor.'))
      .finally(() => ativo && setACarregar(false));

    return () => {
      ativo = false;
    };
  }, [recurso, versao, aoSessaoExpirada]);

  // Depois de guardar ou cancelar: volta à lista, mostra a mensagem e atualiza
  const concluido = (texto) => {
    setVista('lista');
    setMensagem(texto);
    setVersao((v) => v + 1);
    aoAlterar();
  };

  const emFormulario = vista !== 'lista';
  const titulo = !emFormulario
    ? 'Indisponibilidades'
    : vista.existente
      ? 'Editar indisponibilidade'
      : 'Nova indisponibilidade';

  return (
    <JanelaModal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={titulo}
      descricao={recurso?.nome}
      Icone={IconeCalendario}
      largura="max-w-2xl"
    >
      {recurso &&
        (emFormulario ? (
          <FormularioIndisponibilidade
            recurso={recurso}
            existente={vista.existente}
            indisponibilidades={dados?.indisponibilidades ?? []}
            aoVoltar={() => setVista('lista')}
            aoGuardado={concluido}
            aoSessaoExpirada={aoSessaoExpirada}
          />
        ) : (
          <VistaLista
            recurso={recurso}
            dados={dados}
            aCarregar={aCarregar}
            erro={erro}
            mensagem={mensagem}
            aoNova={() => {
              setMensagem('');
              setVista({ existente: null });
            }}
            aoEditar={(item) => {
              setMensagem('');
              setVista({ existente: item });
            }}
            aoCancelado={() => concluido('Indisponibilidade cancelada. As unidades voltam a estar disponíveis nesse período.')}
            aoTentarDeNovo={() => setVersao((v) => v + 1)}
            aoSessaoExpirada={aoSessaoExpirada}
          />
        ))}
    </JanelaModal>
  );
}

/* ======================= A lista ======================= */

function VistaLista({ recurso, dados, aCarregar, erro, mensagem, aoNova, aoEditar, aoCancelado, aoTentarDeNovo, aoSessaoExpirada }) {
  const [separador, setSeparador] = useState('atuais');
  const [idACancelar, setIdACancelar] = useState(null);
  const [aCancelar, setACancelar] = useState(false);
  const [erroCancelar, setErroCancelar] = useState('');

  const hoje = hojeLisboa();
  const total = recurso.quantidade;
  const paradasHoje = dados?.indisponiveisHoje ?? 0;
  const livresHoje = Math.max(0, total - paradasHoje);

  const todas = (dados?.indisponibilidades ?? []).map((item) => ({ ...item, estado: estadoDe(item, hoje) }));
  const atuais = todas
    .filter((i) => i.estado === 'EM_VIGOR' || i.estado === 'AGENDADA')
    .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio));
  const historico = todas
    .filter((i) => i.estado === 'TERMINADA' || i.estado === 'CANCELADA')
    .sort((a, b) => b.dataInicio.localeCompare(a.dataInicio));
  const visiveis = separador === 'atuais' ? atuais : historico;

  const confirmarCancelamento = async (id) => {
    setACancelar(true);
    setErroCancelar('');
    try {
      const { ok, status, corpo } = await cancelarIndisponibilidade(id);
      if (status === 401) return aoSessaoExpirada();
      if (!ok) return setErroCancelar(corpo.mensagem ?? 'Não foi possível cancelar.');
      setIdACancelar(null);
      aoCancelado();
    } catch {
      setErroCancelar('Não foi possível ligar ao servidor.');
    } finally {
      setACancelar(false);
    }
  };

  if (erro) {
    return (
      <div className="pb-6">
        <p role="alert" className="rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erro}
        </p>
        <button type="button" onClick={aoTentarDeNovo} className="botao-secundario mt-4">
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="pb-6">
      {mensagem && (
        <p role="status" className="mb-4 rounded-controle border border-sucesso/30 bg-sucesso-fundo px-3 py-2.5 text-sm text-sucesso">
          {mensagem}
        </p>
      )}

      {/* ---------- Resumo de hoje: uma "peça" por unidade ---------- */}
      <div className="rounded-controle border border-contorno bg-fundo p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm">
            <strong className="text-2xl font-semibold tabular-nums">{aCarregar && !dados ? '–' : livresHoje}</strong>
            <span className="text-secundario"> de {total} disponíveis hoje</span>
          </p>
          {paradasHoje > 0 && (
            <span className="rounded-full bg-aviso-fundo px-2.5 py-0.5 text-apoio font-semibold text-aviso">
              {paradasHoje} {paradasHoje === 1 ? 'indisponível' : 'indisponíveis'}
            </span>
          )}
        </div>
        {/* Até 30 unidades, desenha-se uma peça por unidade; acima disso, uma barra */}
        {total <= 30 ? (
          <div className="mt-3 flex flex-wrap gap-1" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-3 w-5 rounded-sm ${i < livresHoje ? 'bg-sucesso' : 'bg-aviso'}`} />
            ))}
          </div>
        ) : (
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-aviso" aria-hidden="true">
            <div className="h-full bg-sucesso" style={{ width: `${(livresHoje / total) * 100}%` }} />
          </div>
        )}
      </div>

      {/* ---------- Separadores e botão ---------- */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Que indisponibilidades mostrar" className="flex rounded-controle border border-contorno bg-fundo p-1">
          {[
            { valor: 'atuais', texto: 'Atuais e agendadas', total: atuais.length },
            { valor: 'historico', texto: 'Histórico', total: historico.length },
          ].map((s) => (
            <button
              key={s.valor}
              type="button"
              aria-pressed={separador === s.valor}
              onClick={() => setSeparador(s.valor)}
              className={`flex min-h-9 items-center gap-1.5 rounded-controle px-3 text-sm transition-colors ${
                separador === s.valor ? 'bg-superficie font-semibold text-texto shadow-sm' : 'text-secundario hover:text-texto'
              }`}
            >
              {s.texto}
              <span className="text-apoio tabular-nums text-secundario">{s.total}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={aoNova}
          disabled={recurso.estado === 'INATIVO'}
          title={recurso.estado === 'INATIVO' ? 'O recurso está inativo.' : undefined}
          className="botao-principal inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconeMais className="h-4 w-4" />
          Nova indisponibilidade
        </button>
      </div>

      {/* ---------- A lista ---------- */}
      <div className="mt-4" aria-busy={aCarregar}>
        {aCarregar && !dados ? (
          <p role="status" className="py-6 text-center text-sm text-secundario">
            A carregar…
          </p>
        ) : visiveis.length === 0 ? (
          <div className="rounded-controle border border-dashed border-contorno px-4 py-8 text-center">
            <p className="font-semibold">
              {separador === 'atuais' ? 'Nenhum período marcado' : 'Ainda não há histórico'}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-secundario">
              {separador === 'atuais'
                ? `Marque um período quando alguma unidade não puder ser usada (por exemplo, numa reparação). As reservas ficam limitadas às unidades restantes.`
                : 'Os períodos que terminarem ou forem cancelados aparecem aqui.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-contorno rounded-controle border border-contorno">
            {visiveis.map((item) => {
              const estado = ESTADOS_INDISPONIBILIDADE[item.estado];
              const podeAlterar = item.estado === 'EM_VIGOR' || item.estado === 'AGENDADA';
              const umDia = soData(item.dataInicio) === soData(item.dataFim);

              return (
                <li key={item.id} className="p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold tabular-nums">
                          {umDia ? mostrarData(item.dataInicio) : `${mostrarData(item.dataInicio)} – ${mostrarData(item.dataFim)}`}
                        </p>
                        <span className={`rounded-full px-2 py-0.5 text-apoio font-semibold ${estado.classes}`}>{estado.texto}</span>
                      </div>
                      <p className="mt-1 text-sm">
                        <strong className="font-semibold tabular-nums">{item.quantidade}</strong>
                        <span className="text-secundario"> de {total} {total === 1 ? 'unidade' : 'unidades'}</span>
                        {item.motivo && <span className="text-secundario"> · {item.motivo}</span>}
                      </p>
                    </div>

                    {podeAlterar && idACancelar !== item.id && (
                      <div className="flex shrink-0 gap-1">
                        <BotaoAcao Icone={IconeEditar} texto="Editar" aoClicar={() => aoEditar(item)} />
                        <BotaoAcao
                          Icone={IconeFechar}
                          texto="Cancelar"
                          perigo
                          aoClicar={() => {
                            setErroCancelar('');
                            setIdACancelar(item.id);
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Confirmação no próprio item (como nos talhões do colega) */}
                  {idACancelar === item.id && (
                    <div className="mt-3 rounded-controle border border-aviso/40 bg-aviso-fundo p-3">
                      <p className="text-sm">
                        Cancelar este período? As {item.quantidade} {item.quantidade === 1 ? 'unidade volta' : 'unidades voltam'} a poder ser reservadas.
                      </p>
                      {erroCancelar && <p className="mt-2 text-sm text-erro">{erroCancelar}</p>}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" className="botao-secundario" disabled={aCancelar} onClick={() => setIdACancelar(null)}>
                          Manter
                        </button>
                        <button
                          type="button"
                          disabled={aCancelar}
                          onClick={() => confirmarCancelamento(item.id)}
                          className="inline-flex min-h-11 items-center rounded-controle bg-erro px-4 text-sm font-semibold text-sobre-principal hover:opacity-90 disabled:opacity-60"
                        >
                          {aCancelar ? 'A cancelar…' : 'Cancelar período'}
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

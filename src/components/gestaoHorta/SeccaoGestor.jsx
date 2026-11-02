import { useCallback, useEffect, useState } from 'react';
import { obterGestor, retirarGestor } from '../../services/horta.service.js';
import ModalDefinirGestor from './ModalDefinirGestor.jsx';
import { AlertaErro, AlertaSucesso } from '../gerais/CamposFormulario.jsx';

// "Sofia Martins" → "SM"
const iniciais = (nome = '') => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
};

// "2026-10-28T00:00:00.000Z" → "28 de outubro de 2026"
const formatarData = (iso) =>
  new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });

export default function SeccaoGestor({ idHorta, podeGerir, aoSessaoExpirada }) {
  // undefined = a carregar; null = a horta não tem Gestor; objeto = o Gestor
  const [gestor, setGestor] = useState(undefined);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [aConfirmarRetirar, setAConfirmarRetirar] = useState(false); // pergunta "Tem a certeza?"
  const [aRetirar, setARetirar] = useState(false);

  // ---- Carregar o Gestor quando a secção aparece ----
  useEffect(() => {
    let ativo = true;

    obterGestor(idHorta)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (ok) setGestor(corpo.dados.gestor);
        else if (status === 401) aoSessaoExpirada();
        else setErro(corpo.mensagem ?? 'Não foi possível obter o Gestor.');
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor.'));

    return () => {
      ativo = false;
    };
  }, [idHorta, aoSessaoExpirada]);

  // ---- Depois de escolher no modal ----
  // useCallback: a função mantém-se a mesma entre renderizações (o modal recebe-a como prop)
  const aposDefinir = useCallback((novoGestor, textoMensagem) => {
    setGestor(novoGestor);
    setMensagem(textoMensagem ?? 'Gestor definido.');
    setErro('');
    setModalAberto(false);
  }, []);

  // ---- Retirar o Gestor (depois da confirmação) ----
  const retirar = async () => {
    setErro('');
    setMensagem('');
    setARetirar(true);

    try {
      const { ok, status, corpo } = await retirarGestor(idHorta);

      // 200 retirado; 404 = já não havia Gestor (o resultado final é o mesmo)
      if (ok || status === 404) {
        setGestor(null);
        setMensagem(ok ? corpo.mensagem ?? 'Gestor retirado.' : '');
      } else if (status === 401) {
        aoSessaoExpirada();
      } else {
        setErro(corpo.mensagem ?? 'Não foi possível retirar o Gestor.');
      }
    } catch {
      setErro('Não foi possível ligar ao servidor.');
    } finally {
      setARetirar(false);
      setAConfirmarRetirar(false);
    }
  };

  return (
    <section className="cartao mt-6" aria-labelledby="titulo-gestor">
      <h2 id="titulo-gestor" className="titulo-seccao">
        Gestor da horta
      </h2>
      <p className="mt-1 text-sm text-secundario">Cada horta tem, no máximo, um Gestor.</p>

      <AlertaSucesso>{mensagem}</AlertaSucesso>
      <AlertaErro>{erro}</AlertaErro>

      <div className="mt-6">
        {gestor === undefined ? (
          <p className="text-sm text-secundario">A carregar…</p>
        ) : gestor === null ? (
          <p className="text-sm text-secundario">Esta horta ainda não tem Gestor.</p>
        ) : (
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-suave text-apoio font-semibold text-principal">
              {iniciais(gestor.utilizador.nomeCompleto)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{gestor.utilizador.nomeCompleto}</p>
              <p className="truncate text-apoio text-secundario">
                {gestor.utilizador.email} · desde {formatarData(gestor.dataInicio)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Ações: só para o Administrador, e só depois de carregar */}
      {podeGerir && gestor !== undefined && (
        <div className="mt-6">
          {aConfirmarRetirar ? (
            /* Confirmação antes de retirar: a ação tira permissões a uma pessoa */
            <div className="rounded-cartao border border-aviso/30 bg-aviso-fundo p-4" role="alertdialog" aria-labelledby="pergunta-retirar">
              <p id="pergunta-retirar" className="text-sm text-texto">
                Retirar <strong>{gestor.utilizador.nomeCompleto}</strong> da gestão desta horta? Perde o acesso à gestão de imediato.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setAConfirmarRetirar(false)}
                  disabled={aRetirar}
                  className="botao-secundario"
                >
                  Cancelar
                </button>
                <button type="button" onClick={retirar} disabled={aRetirar} className="botao-principal">
                  {aRetirar ? 'A retirar…' : 'Sim, retirar'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => setModalAberto(true)} className="botao-principal">
                {gestor ? 'Substituir Gestor' : 'Definir Gestor'}
              </button>
              {gestor && (
                <button
                  type="button"
                  onClick={() => {
                    setMensagem('');
                    setAConfirmarRetirar(true);
                  }}
                  className="botao-secundario"
                >
                  Retirar Gestor
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {podeGerir && (
        <ModalDefinirGestor
          aberto={modalAberto}
          idHorta={idHorta}
          gestorAtual={gestor}
          aoFechar={() => setModalAberto(false)}
          aoDefinir={aposDefinir}
          aoSessaoExpirada={aoSessaoExpirada}
        />
      )}
    </section>
  );
}

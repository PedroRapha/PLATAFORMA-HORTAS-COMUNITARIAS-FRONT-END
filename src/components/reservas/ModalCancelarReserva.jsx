// src/components/reservas/ModalCancelarReserva.jsx
// Cancelar uma reserva: pelo próprio (RF064, motivo opcional) ou pelo Gestor (RF065, motivo obrigatório).
//
// reserva: null → fechado · comoGestor: muda os textos e torna o motivo obrigatório
// aoConfirmar(motivo): async; devolve null se correu bem, ou o texto do erro
import { useState } from 'react';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../zonasRecursos/JanelaModal.jsx';
import { AreaTexto } from '../zonasRecursos/CamposEspacos.jsx';
import { IconeAviso } from '../zonasRecursos/IconesEspacos.jsx';
import { formatarPeriodo, textoItem } from './formatosReserva.js';

export default function ModalCancelarReserva({ reserva, comoGestor = false, aoFechar, aoConfirmar }) {
  return (
    <JanelaModal aberto={Boolean(reserva)} aoFechar={aoFechar} titulo={`Cancelar a reserva ${reserva?.referencia ?? ''}`} Icone={IconeAviso} tom="erro">
      {reserva && <Formulario reserva={reserva} comoGestor={comoGestor} aoFechar={aoFechar} aoConfirmar={aoConfirmar} />}
    </JanelaModal>
  );
}

function Formulario({ reserva, comoGestor, aoFechar, aoConfirmar }) {
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const confirmar = async () => {
    // O Gestor tem de dizer porquê (a pessoa recebe o motivo)
    if (comoGestor && motivo.trim().length < 3) return setErroMotivo('Indique o motivo (pelo menos 3 caracteres).');
    setAEnviar(true);
    setErro('');
    try {
      const mensagemErro = await aoConfirmar(motivo.trim());
      if (mensagemErro) setErro(mensagemErro);
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const consequencias = comoGestor
    ? [
        `${reserva.utilizador?.nomeCompleto ?? 'Quem reservou'} recebe uma notificação e um email com o motivo.`,
        'Os recursos voltam a ficar livres nesse período.',
        'Não pode ser desfeito: a pessoa terá de fazer outra reserva.',
      ]
    : ['Os recursos voltam a ficar livres para outras pessoas.', 'Não pode ser desfeito: terá de fazer outra reserva.'];

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        confirmar();
      }}
    >
      {/* Que reserva é: para não cancelar a errada */}
      <div className="rounded-controle border border-contorno bg-fundo p-3 text-sm">
        <p className="font-semibold">{formatarPeriodo(reserva.dataInicio, reserva.dataFim)}</p>
        <p className="mt-0.5 text-secundario">{reserva.itens.map(textoItem).join(' · ')}</p>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-secundario">
        {consequencias.map((texto) => (
          <li key={texto} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secundario/60" />
            <span>{texto}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5">
        <AreaTexto
          id="motivo-cancelar-reserva"
          rotulo="Motivo"
          opcional={!comoGestor}
          valor={motivo}
          aoMudar={(v) => {
            setMotivo(v);
            setErroMotivo('');
          }}
          maximo={500}
          linhas={3}
          erro={erroMotivo}
          placeholder={comoGestor ? 'Ex.: a motoenxada avariou e não há outra.' : 'Ex.: mudei de planos.'}
        />
      </div>

      {erro && (
        <p role="alert" className="mt-4 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erro}
        </p>
      )}

      <RodapeModal>
        <button type="button" onClick={aoFechar} disabled={aEnviar} className="botao-secundario">
          Manter reserva
        </button>
        <BotaoEnviar aEnviar={aEnviar} texto="Cancelar reserva" textoAEnviar="A cancelar…" perigo />
      </RodapeModal>
    </form>
  );
}

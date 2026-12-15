// src/components/espacos/ModalConfirmar.jsx
// Uma confirmação simples (arquivar uma zona, inativar um recurso, apagar uma categoria).
//
// pedido: null → fechado; um objeto → aberto, com:
//   { titulo, descricao, consequencias: [texto], textoBotao, perigo?, Icone, tom, executar }
//   executar(): async; devolve null se correu bem, ou o texto do erro a mostrar
import { useState } from 'react';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../gerais/JanelaModal.jsx';

export default function ModalConfirmar({ pedido, aoFechar }) {
  return (
    <JanelaModal
      aberto={Boolean(pedido)}
      aoFechar={aoFechar}
      titulo={pedido?.titulo}
      descricao={pedido?.descricao}
      Icone={pedido?.Icone}
      tom={pedido?.tom ?? 'aviso'}
    >
      {pedido && <Confirmacao pedido={pedido} aoFechar={aoFechar} />}
    </JanelaModal>
  );
}

function Confirmacao({ pedido, aoFechar }) {
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState('');

  const confirmar = async () => {
    setAEnviar(true);
    setErro('');
    try {
      const mensagemErro = await pedido.executar();
      if (mensagemErro) setErro(mensagemErro);
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        confirmar();
      }}
    >
      {pedido.consequencias?.length > 0 && (
        <ul className="space-y-2 text-sm text-secundario">
          {pedido.consequencias.map((texto) => (
            <li key={texto} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secundario/60" />
              <span>{texto}</span>
            </li>
          ))}
        </ul>
      )}

      {erro && (
        <p role="alert" className="mt-4 rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
          {erro}
        </p>
      )}

      <RodapeModal>
        <button type="button" onClick={aoFechar} disabled={aEnviar} className="botao-secundario">
          Cancelar
        </button>
        <BotaoEnviar aEnviar={aEnviar} texto={pedido.textoBotao} textoAEnviar="Um momento…" perigo={pedido.perigo} autoFocus />
      </RodapeModal>
    </form>
  );
}

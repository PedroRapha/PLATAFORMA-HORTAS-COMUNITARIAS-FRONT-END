import { useState } from 'react';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../gerais/JanelaModal.jsx';
import { CampoTexto, AreaTexto, camposAlterados, primeirosErros } from './CamposEspacos.jsx';
import { IconeZona, IconeEditar } from './IconesEspacos.jsx';
import { criarZona, atualizarZona, reativarZona } from '../../services/espacos.service.js';

const paraFormulario = (zona) => ({
  nome: zona?.nome ?? '',
  descricao: zona?.descricao ?? '',
  condicoesUtilizacao: zona?.condicoesUtilizacao ?? '',
});

export default function ModalZona({ aberto, zona, idHorta, aoFechar, aoGuardar, aoSessaoExpirada }) {
  return (
    <JanelaModal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={zona ? 'Editar zona comum' : 'Nova zona comum'}
      descricao={
        zona
          ? zona.nome
          : 'Um espaço partilhado por todos na horta, como a compostagem ou o armazém de ferramentas.'
      }
      Icone={zona ? IconeEditar : IconeZona}
      largura="max-w-xl"
    >
      {/* O formulário fica num componente à parte para começar limpo cada vez que o modal abre */}
      <FormularioZona
        zona={zona}
        idHorta={idHorta}
        aoFechar={aoFechar}
        aoGuardar={aoGuardar}
        aoSessaoExpirada={aoSessaoExpirada}
      />
    </JanelaModal>
  );
}

function FormularioZona({ zona, idHorta, aoFechar, aoGuardar, aoSessaoExpirada }) {
  const iniciais = paraFormulario(zona);
  const [valores, setValores] = useState(iniciais);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  // Quando o nome já existe numa zona ARQUIVADA, oferecemos reativá-la
  const [repetidaArquivada, setRepetidaArquivada] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  const mudar = (campo) => (valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    if (campo === 'nome') setRepetidaArquivada(null);
  };

  const tratarResposta = ({ ok, status, corpo }) => {
    if (ok) return aoGuardar(corpo.dados.zona, corpo.mensagem);
    if (status === 401) return aoSessaoExpirada();
    setErros(primeirosErros(corpo.erros));
    setErroGeral(corpo.erros ? '' : corpo.mensagem ?? 'Não foi possível guardar a zona comum.');
    if (corpo.codigo === 'NOME_REPETIDO' && corpo.dados?.arquivada) setRepetidaArquivada(corpo.dados.idExistente);
  };

  const guardar = async () => {
    setErroGeral('');

    // Verificação rápida antes de enviar (a API valida sempre de novo)
    if (valores.nome.trim().length < 2) {
      setErros({ nome: 'O nome deve ter pelo menos 2 caracteres.' });
      return;
    }

    const dados = zona ? camposAlterados(valores, iniciais) : valores;
    if (zona && Object.keys(dados).length === 0) {
      aoFechar(); // nada mudou: não vale a pena um pedido
      return;
    }

    setAEnviar(true);
    try {
      tratarResposta(zona ? await atualizarZona(idHorta, zona.id, dados) : await criarZona(idHorta, dados));
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const reativarExistente = async () => {
    setAEnviar(true);
    try {
      tratarResposta(await reativarZona(idHorta, repetidaArquivada));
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
      <div className="space-y-5">
        <CampoTexto
          id="zona-nome"
          rotulo="Nome"
          valor={valores.nome}
          aoMudar={mudar('nome')}
          maximo={100}
          erro={erros.nome}
          placeholder="Ex.: Compostagem"
          autoFocus
          required
        />

        {repetidaArquivada && (
          <div className="flex flex-col gap-3 rounded-controle border border-aviso/40 bg-aviso-fundo p-3 text-sm sm:flex-row sm:items-center">
            <p className="flex-1 text-texto">Há uma zona arquivada com este nome. Quer reativá-la em vez de criar outra?</p>
            <button
              type="button"
              onClick={reativarExistente}
              disabled={aEnviar}
              className="botao-secundario shrink-0"
            >
              Reativar a existente
            </button>
          </div>
        )}

        <AreaTexto
          id="zona-descricao"
          rotulo="Descrição"
          opcional
          valor={valores.descricao}
          aoMudar={mudar('descricao')}
          maximo={1000}
          linhas={3}
          erro={erros.descricao}
          ajuda="Onde fica e para que serve."
        />

        <AreaTexto
          id="zona-condicoes"
          rotulo="Condições de utilização"
          opcional
          valor={valores.condicoesUtilizacao}
          aoMudar={mudar('condicoesUtilizacao')}
          maximo={2000}
          linhas={5}
          erro={erros.condicoesUtilizacao}
          ajuda="As regras que todos os participantes veem. Escreva uma regra por linha."
        />

        {erroGeral && (
          <p role="alert" className="rounded-controle border border-erro/30 bg-erro-fundo px-3 py-2.5 text-sm text-erro">
            {erroGeral}
          </p>
        )}
      </div>

      <RodapeModal>
        <button type="button" onClick={aoFechar} disabled={aEnviar} className="botao-secundario">
          Cancelar
        </button>
        <BotaoEnviar
          aEnviar={aEnviar}
          texto={zona ? 'Guardar alterações' : 'Registar zona'}
          textoAEnviar="A guardar…"
        />
      </RodapeModal>
    </form>
  );
}

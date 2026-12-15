// src/components/espacos/ModalCategoria.jsx
// Registar ou editar uma categoria de recursos (só o Administrador).
import { useState } from 'react';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../gerais/JanelaModal.jsx';
import { CampoTexto, AreaTexto, camposAlterados, primeirosErros } from './CamposEspacos.jsx';
import IconeDaCategoria from './IconeDaCategoria.jsx';
import { IconeCategoria, IconeEditar } from './IconesEspacos.jsx';
import { criarCategoria, atualizarCategoria } from '../../services/espacos.service.js';

const paraFormulario = (c) => ({ nome: c?.nome ?? '', descricao: c?.descricao ?? '', iconeUrl: c?.iconeUrl ?? '' });

export default function ModalCategoria({ aberto, categoria, aoFechar, aoGuardar, aoSessaoExpirada }) {
  return (
    <JanelaModal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={categoria ? 'Editar categoria' : 'Nova categoria'}
      descricao={categoria ? categoria.nome : 'As categorias são as mesmas em todas as hortas.'}
      Icone={categoria ? IconeEditar : IconeCategoria}
    >
      <FormularioCategoria categoria={categoria} aoFechar={aoFechar} aoGuardar={aoGuardar} aoSessaoExpirada={aoSessaoExpirada} />
    </JanelaModal>
  );
}

function FormularioCategoria({ categoria, aoFechar, aoGuardar, aoSessaoExpirada }) {
  const iniciais = paraFormulario(categoria);
  const [valores, setValores] = useState(iniciais);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const mudar = (campo) => (valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const guardar = async () => {
    setErroGeral('');
    const novosErros = {};
    if (valores.nome.trim().length < 2) novosErros.nome = 'O nome deve ter pelo menos 2 caracteres.';
    if (valores.iconeUrl && !/^https?:\/\//i.test(valores.iconeUrl.trim())) {
      novosErros.iconeUrl = 'O endereço tem de começar por http:// ou https://.';
    }
    if (Object.keys(novosErros).length > 0) return setErros(novosErros);

    const dados = categoria ? camposAlterados(valores, iniciais) : valores;
    if (categoria && Object.keys(dados).length === 0) return aoFechar();

    setAEnviar(true);
    try {
      const { ok, status, corpo } = categoria
        ? await atualizarCategoria(categoria.id, dados)
        : await criarCategoria(dados);
      if (ok) return aoGuardar(corpo.mensagem);
      if (status === 401) return aoSessaoExpirada();
      setErros(primeirosErros(corpo.erros));
      setErroGeral(corpo.erros ? '' : corpo.mensagem ?? 'Não foi possível guardar a categoria.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  // Pré-visualização do ícone, com o que está escrito no campo
  const previsao = { iconeUrl: valores.iconeUrl.trim() };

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
          id="categoria-nome"
          rotulo="Nome"
          valor={valores.nome}
          aoMudar={mudar('nome')}
          maximo={100}
          erro={erros.nome}
          placeholder="Ex.: Rega"
          autoFocus
          required
        />
        <AreaTexto
          id="categoria-descricao"
          rotulo="Descrição"
          opcional
          valor={valores.descricao}
          aoMudar={mudar('descricao')}
          maximo={500}
          linhas={2}
          erro={erros.descricao}
          placeholder="Ex.: Regadores, mangueiras e aspersores."
        />
        <div className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <CampoTexto
              id="categoria-icone"
              rotulo="Endereço do ícone"
              opcional
              type="url"
              valor={valores.iconeUrl}
              aoMudar={mudar('iconeUrl')}
              maximo={500}
              erro={erros.iconeUrl}
              ajuda="Uma imagem quadrada (por exemplo, no Cloudinary). Sem ícone, usa-se a etiqueta."
              placeholder="https://…"
            />
          </div>
          {/* key: ao mudar o endereço, a imagem volta a tentar carregar */}
          <div className={erros.iconeUrl ? 'mb-7' : 'mb-7'}>
            <IconeDaCategoria key={previsao.iconeUrl} categoria={previsao} />
          </div>
        </div>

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
        <BotaoEnviar aEnviar={aEnviar} texto={categoria ? 'Guardar alterações' : 'Registar categoria'} textoAEnviar="A guardar…" />
      </RodapeModal>
    </form>
  );
}

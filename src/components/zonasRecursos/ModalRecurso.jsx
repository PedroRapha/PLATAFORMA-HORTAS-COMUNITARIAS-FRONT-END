import { useState } from 'react';
import { Link } from 'react-router-dom';
import JanelaModal, { BotaoEnviar, RodapeModal } from '../gerais/JanelaModal.jsx';
import { Campo, CampoTexto, camposAlterados, primeirosErros, ligarAjuda } from './CamposEspacos.jsx';
import { IconeRecurso, IconeEditar } from './IconesEspacos.jsx';
import { ESTADOS_RECURSO } from './EstadoRecurso.jsx';
import { classesInput } from '../gerais/CamposFormulario.jsx';
import { criarRecurso, atualizarRecurso } from '../../services/espacos.service.js';

const paraFormulario = (recurso) => ({
  nome: recurso?.nome ?? '',
  // O <select> trabalha com texto; converte-se para número ao enviar
  idCategoria: recurso ? String(recurso.categoria.id) : '',
  quantidade: recurso?.quantidade ?? 1,
  estado: recurso?.estado ?? 'DISPONIVEL',
});

export default function ModalRecurso({ aberto, recurso, idHorta, categorias, ehAdministrador, aoFechar, aoGuardar, aoSessaoExpirada }) {
  return (
    <JanelaModal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={recurso ? 'Editar recurso' : 'Novo recurso'}
      descricao={recurso ? recurso.nome : 'Um equipamento ou ferramenta partilhado pelos participantes da horta.'}
      Icone={recurso ? IconeEditar : IconeRecurso}
      largura="max-w-xl"
    >
      <FormularioRecurso
        recurso={recurso}
        idHorta={idHorta}
        categorias={categorias}
        ehAdministrador={ehAdministrador}
        aoFechar={aoFechar}
        aoGuardar={aoGuardar}
        aoSessaoExpirada={aoSessaoExpirada}
      />
    </JanelaModal>
  );
}

function FormularioRecurso({ recurso, idHorta, categorias, ehAdministrador, aoFechar, aoGuardar, aoSessaoExpirada }) {
  const iniciais = paraFormulario(recurso);
  const [valores, setValores] = useState(iniciais);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [repetidoInativo, setRepetidoInativo] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  const semCategorias = categorias.length === 0;

  const mudar = (campo) => (valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
    if (campo === 'nome') setRepetidoInativo(null);
  };

  // − e + da quantidade, sempre entre 1 e 9999
  const somar = (passo) => mudar('quantidade')(Math.min(9999, Math.max(1, Number(valores.quantidade || 0) + passo)));

  const tratarResposta = ({ ok, status, corpo }) => {
    if (ok) return aoGuardar(corpo.dados.recurso, corpo.mensagem);
    if (status === 401) return aoSessaoExpirada();
    setErros(primeirosErros(corpo.erros));
    setErroGeral(corpo.erros ? '' : corpo.mensagem ?? 'Não foi possível guardar o recurso.');
    if (corpo.codigo === 'NOME_REPETIDO' && corpo.dados?.inativo) setRepetidoInativo(corpo.dados.idExistente);
  };

  const enviar = async (pedidoApi) => {
    setAEnviar(true);
    setErroGeral('');
    try {
      tratarResposta(await pedidoApi());
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const guardar = () => {
    const novosErros = {};
    if (valores.nome.trim().length < 2) novosErros.nome = 'O nome deve ter pelo menos 2 caracteres.';
    if (!valores.idCategoria) novosErros.idCategoria = 'Escolha a categoria do recurso.';
    const quantidade = Number(valores.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 1) novosErros.quantidade = 'Indique um número inteiro, a partir de 1.';
    if (Object.keys(novosErros).length > 0) return setErros(novosErros);

    // A API espera NÚMEROS no idCategoria e na quantidade (o <select> e o <input> dão texto)
    const formulario = { ...valores, nome: valores.nome.trim(), idCategoria: Number(valores.idCategoria), quantidade };
    const inicial = { ...iniciais, idCategoria: Number(iniciais.idCategoria) };

    if (!recurso) return enviar(() => criarRecurso(idHorta, formulario));

    const dados = camposAlterados(formulario, inicial);
    if (Object.keys(dados).length === 0) return aoFechar();
    return enviar(() => atualizarRecurso(idHorta, recurso.id, dados));
  };

  if (semCategorias) {
    return (
      <div className="rounded-controle border border-aviso/40 bg-aviso-fundo p-4 text-sm">
        <p className="font-semibold">Ainda não há categorias de recursos.</p>
        <p className="mt-1 text-secundario">
          Cada recurso pertence a uma categoria (por exemplo, «Rega» ou «Ferramentas manuais»).
          {ehAdministrador ? ' Crie a primeira para poder registar recursos.' : ' Peça ao Administrador para as criar.'}
        </p>
        {ehAdministrador && (
          <Link to="/categorias-recursos" className="botao-secundario mt-4 inline-flex">
            Gerir categorias
          </Link>
        )}
      </div>
    );
  }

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
          id="recurso-nome"
          rotulo="Nome"
          valor={valores.nome}
          aoMudar={mudar('nome')}
          maximo={100}
          erro={erros.nome}
          placeholder="Ex.: Regador de 10 L"
          autoFocus
          required
        />

        {repetidoInativo && (
          <div className="flex flex-col gap-3 rounded-controle border border-aviso/40 bg-aviso-fundo p-3 text-sm sm:flex-row sm:items-center">
            <p className="flex-1">Há um recurso inativo com este nome. Quer voltar a pô-lo disponível?</p>
            <button
              type="button"
              disabled={aEnviar}
              onClick={() => enviar(() => atualizarRecurso(idHorta, repetidoInativo, { estado: 'DISPONIVEL' }))}
              className="botao-secundario shrink-0"
            >
              Reativar o existente
            </button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
          <Campo id="recurso-categoria" rotulo="Categoria" erro={erros.idCategoria}>
            <select
              id="recurso-categoria"
              value={valores.idCategoria}
              onChange={(e) => mudar('idCategoria')(e.target.value)}
              className={classesInput(erros.idCategoria)}
              {...ligarAjuda('recurso-categoria', erros.idCategoria)}
            >
              <option value="">Escolha uma categoria</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </Campo>

          {/* Quantidade com − e +: mais rápido no telemóvel do que escrever */}
          <Campo id="recurso-quantidade" rotulo="Quantidade" erro={erros.quantidade}>
            <div className="flex">
              <button
                type="button"
                onClick={() => somar(-1)}
                aria-label="Menos um"
                disabled={Number(valores.quantidade) <= 1}
                className="min-h-11 w-11 rounded-l-controle border border-r-0 border-contorno bg-fundo text-lg text-secundario hover:bg-suave disabled:opacity-40"
              >
                −
              </button>
              <input
                id="recurso-quantidade"
                type="number"
                inputMode="numeric"
                min={1}
                max={9999}
                value={valores.quantidade}
                onChange={(e) => mudar('quantidade')(e.target.value)}
                className="min-h-11 w-20 border border-contorno bg-superficie text-center text-sm tabular-nums focus:border-principal focus:outline-none focus:ring-2 focus:ring-principal/25"
                {...ligarAjuda('recurso-quantidade', erros.quantidade)}
              />
              <button
                type="button"
                onClick={() => somar(1)}
                aria-label="Mais um"
                className="min-h-11 w-11 rounded-r-controle border border-l-0 border-contorno bg-fundo text-lg text-secundario hover:bg-suave"
              >
                +
              </button>
            </div>
          </Campo>
        </div>

        {/* O estado como cartões de escolha: vê-se logo o que cada um significa */}
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Estado</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {ESTADOS_RECURSO.map(({ valor, texto, explicacao, ponto }) => {
              const escolhido = valores.estado === valor;
              return (
                <label
                  key={valor}
                  className={`flex cursor-pointer gap-2.5 rounded-controle border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-principal ${
                    escolhido ? 'border-principal bg-suave' : 'border-contorno hover:bg-fundo'
                  }`}
                >
                  <input
                    type="radio"
                    name="recurso-estado"
                    value={valor}
                    checked={escolhido}
                    onChange={() => mudar('estado')(valor)}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${ponto}`} />
                  <span>
                    <span className="block text-sm font-semibold">{texto}</span>
                    <span className="block text-apoio text-secundario">{explicacao}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {erros.estado && <p className="mt-1.5 text-apoio text-erro">{erros.estado}</p>}
        </fieldset>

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
          texto={recurso ? 'Guardar alterações' : 'Registar recurso'}
          textoAEnviar="A guardar…"
        />
      </RodapeModal>
    </form>
  );
}

// src/pages/CategoriasRecursos.jsx  (rota /categorias-recursos)
// O Administrador gere as categorias de recursos, que são as mesmas em todas as hortas.
// Uma categoria só se apaga se nenhum recurso a usar (a API confirma sempre).
import { useEffect, useMemo, useState } from 'react';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { listarCategorias, apagarCategoria } from '../services/espacos.service.js';
import ModalCategoria from '../components/zonasRecursos/ModalCategoria.jsx';
import ModalConfirmar from '../components/zonasRecursos/ModalConfirmar.jsx';
import IconeDaCategoria from '../components/zonasRecursos/IconeDaCategoria.jsx';
import { BotaoAcao } from '../components/zonasRecursos/CartaoZona.jsx';
import { Pesquisa, EstadoVazio, GrelhaEsqueleto } from '../components/zonasRecursos/FiltrosEspacos.jsx';
import { IconeCategoria, IconeMais, IconeEditar, IconeLixo } from '../components/zonasRecursos/IconesEspacos.jsx';

const GRELHA = 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3';

export default function CategoriasRecursos() {
  const { terminarSessao } = useAuth();
  const [categorias, setCategorias] = useState([]);
  const [podeGerir, setPodeGerir] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [versao, setVersao] = useState(0);
  const [emEdicao, setEmEdicao] = useState(undefined);
  const [confirmacao, setConfirmacao] = useState(null);

  useEffect(() => {
    let ativo = true;
    listarCategorias()
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (!ok) return setErro(corpo.mensagem ?? 'Não foi possível carregar as categorias.');
        setCategorias(corpo.dados.categorias);
        setPodeGerir(corpo.dados.podeGerir);
      })
      .catch(() => ativo && setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));
    return () => {
      ativo = false;
    };
  }, [versao, terminarSessao]);

  useEffect(() => {
    if (!sucesso) return;
    const temporizador = setTimeout(() => setSucesso(''), 6000);
    return () => clearTimeout(temporizador);
  }, [sucesso]);

  // São poucas: a pesquisa faz-se aqui, sem pedir à API
  const visiveis = useMemo(() => {
    const termo = pesquisa.toLocaleLowerCase('pt');
    return termo
      ? categorias.filter((c) => `${c.nome} ${c.descricao ?? ''}`.toLocaleLowerCase('pt').includes(termo))
      : categorias;
  }, [categorias, pesquisa]);

  const recarregar = (mensagem) => {
    setErro('');
    setSucesso(mensagem);
    setVersao((v) => v + 1);
  };

  const pedirApagar = (categoria) =>
    setConfirmacao({
      titulo: 'Apagar categoria',
      descricao: categoria.nome,
      Icone: IconeLixo,
      tom: 'erro',
      perigo: true,
      textoBotao: 'Apagar',
      consequencias: ['A categoria deixa de existir em todas as hortas.', 'Esta ação não pode ser desfeita.'],
      executar: async () => {
        const { ok, status, corpo } = await apagarCategoria(categoria.id);
        if (status === 401) return terminarSessao(), null;
        if (ok) {
          setConfirmacao(null);
          recarregar(corpo.mensagem);
          return null;
        }
        if (status === 409) setVersao((v) => v + 1);
        return corpo.mensagem ?? 'Não foi possível apagar a categoria.';
      },
    });

  return (
    <AppLayout caminhoAtual="Categorias de recursos">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="titulo-pagina">Categorias de recursos</h1>
          <p className="mt-1 max-w-2xl text-sm text-secundario">
            Organizam os recursos de todas as hortas. O Gestor escolhe uma ao registar cada recurso.
          </p>
        </div>
        {podeGerir && (
          <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex shrink-0 items-center justify-center gap-2">
            <IconeMais className="h-4 w-4" />
            Nova categoria
          </button>
        )}
      </header>

      <div className="mt-6 space-y-3 empty:hidden">
        {sucesso && <AlertaSucesso>{sucesso}</AlertaSucesso>}
        {erro && <AlertaErro>{erro}</AlertaErro>}
      </div>

      {!aCarregar && !podeGerir && (
        <p className="mt-6 rounded-controle border border-contorno bg-fundo px-4 py-3 text-sm text-secundario">
          Só o Administrador pode criar, editar ou apagar categorias.
        </p>
      )}

      <section className="cartao mt-6" aria-label="Lista de categorias">
        {categorias.length > 5 && (
          <div className="mb-5">
            <Pesquisa id="pesquisa-categorias" valor={pesquisa} aoMudar={setPesquisa} placeholder="Pesquisar categorias" />
          </div>
        )}

        {aCarregar ? (
          <GrelhaEsqueleto quantos={3} classeGrelha={GRELHA} />
        ) : visiveis.length === 0 ? (
          <EstadoVazio
            Icone={IconeCategoria}
            titulo={pesquisa ? 'Nenhuma categoria corresponde à pesquisa' : 'Ainda não há categorias'}
            texto={
              pesquisa
                ? 'Experimente outro termo.'
                : 'Crie as primeiras, por exemplo «Rega», «Ferramentas manuais» ou «Máquinas». Sem categorias, os Gestores não conseguem registar recursos.'
            }
            acao={
              !pesquisa &&
              podeGerir && (
                <button type="button" onClick={() => setEmEdicao(null)} className="botao-principal inline-flex items-center gap-2">
                  <IconeMais className="h-4 w-4" />
                  Criar a primeira categoria
                </button>
              )
            }
          />
        ) : (
          <ul className={GRELHA}>
            {visiveis.map((categoria) => {
              const emUso = (categoria.totalRecursos ?? 0) > 0;
              return (
                <li key={categoria.id}>
                  <article className="flex h-full flex-col rounded-cartao border border-contorno bg-superficie p-4">
                    <div className="flex items-start gap-3">
                      <IconeDaCategoria categoria={categoria} />
                      <div className="min-w-0 flex-1">
                        <h2 className="font-semibold">{categoria.nome}</h2>
                        {categoria.descricao && <p className="mt-0.5 text-sm text-secundario">{categoria.descricao}</p>}
                      </div>
                    </div>

                    {podeGerir && (
                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between gap-2 border-t border-contorno pt-3">
                          <span className="text-apoio text-secundario tabular-nums">
                            {emUso
                              ? `${categoria.totalRecursos} ${categoria.totalRecursos === 1 ? 'recurso' : 'recursos'}`
                              : 'Sem recursos'}
                          </span>
                          <div className="flex gap-1">
                            <BotaoAcao Icone={IconeEditar} texto="Editar" aoClicar={() => setEmEdicao(categoria)} />
                            {/* Desativado (com explicação) se algum recurso a usar */}
                            <BotaoAcao
                              Icone={IconeLixo}
                              texto="Apagar"
                              perigo
                              disabled={emUso}
                              title={emUso ? 'Não pode ser apagada: há recursos nesta categoria.' : undefined}
                              aoClicar={() => pedirApagar(categoria)}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ModalCategoria
        aberto={emEdicao !== undefined}
        categoria={emEdicao ?? null}
        aoFechar={() => setEmEdicao(undefined)}
        aoGuardar={(mensagem) => {
          setEmEdicao(undefined);
          recarregar(mensagem);
        }}
        aoSessaoExpirada={terminarSessao}
      />
      <ModalConfirmar pedido={confirmacao} aoFechar={() => setConfirmacao(null)} />
    </AppLayout>
  );
}

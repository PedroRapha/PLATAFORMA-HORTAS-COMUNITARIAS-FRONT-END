// src/pages/Conta.jsx
// Página "Conta": mostra os dados do utilizador e permite alterá-los.
// Abre quando o utilizador clica em "Conta" no NavBar (rota /conta).
//
// A página tem DOIS MODOS, controlados pelo estado "aEditar":
//   - modo de leitura (aEditar = false): mostra os dados em texto, com um botão "Editar dados";
//   - modo de edição  (aEditar = true):  mostra um formulário com os campos que podem mudar.
//
// Fluxo de uma alteração:
//   1. o utilizador clica em "Editar dados" → o formulário é preenchido com os dados atuais;
//   2. altera o que quiser e clica em "Guardar alterações";
//   3. a página descobre QUE campos mudaram e envia só esses (PATCH /utilizadores/me);
//   4. se a API responder 200, a página guarda o utilizador novo e volta ao modo de leitura.

import { useState } from 'react';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx'; 
import { atualizarPerfil } from '../services/auth.service.js';
import {
  Campo,
  classesInput,
  AlertaErro,
  AlertaSucesso,
} from '../components/gerais/CamposFormulario.jsx';
import AlterarPalavraPasse from '../components/autenticacao/AlterarPalavraPasse.jsx';

/* ------------------------------------------------------------------
   Constantes e funções auxiliares (ficam fora do componente porque
   não dependem do estado: são criadas uma só vez)
   ------------------------------------------------------------------ */

// Os únicos campos que o utilizador pode alterar.
// É a mesma lista que o back-end aceita no validarAtualizacaoPerfil.
const CAMPOS_EDITAVEIS = ['nomeCompleto', 'telefone', 'moradaLn1', 'moradaLn2', 'codPostal'];

// Transforma os dados da API nos valores iniciais do formulário.
// Os campos vazios vêm como null da API, mas um <input> precisa de texto,
// por isso null passa a '' (com "?? ''").
// Exemplo: { telefone: null, nomeCompleto: 'Ana' } → { telefone: '', nomeCompleto: 'Ana', ... }
const paraFormulario = (utilizador) =>
  Object.fromEntries(CAMPOS_EDITAVEIS.map((campo) => [campo, utilizador?.[campo] ?? '']));

// Compara o formulário com os dados originais e devolve SÓ o que mudou.
// Exemplo: se só o telefone mudou → { telefone: '912345678' }
// Enviar só as alterações é exatamente o que o PATCH pede, e evita
// sobrescrever dados que o utilizador nem tocou.
const calcularAlteracoes = (form, original) =>
  Object.fromEntries(
    CAMPOS_EDITAVEIS
      .filter((campo) => form[campo].trim() !== (original?.[campo] ?? ''))
      .map((campo) => [campo, form[campo]]),
  );

// Mostra um valor ou, se estiver vazio, o texto "Não indicado"
const valorOuVazio = (valor) =>
  valor ? valor : <span className="text-secundario">Não indicado</span>;

// "2026-10-21T23:08:59.005Z" → "21 de outubro de 2026"
const formatarData = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

// Os estados vêm do enum do Prisma (ATIVO, SUSPENSO...). Aqui ficam legíveis.
const nomesEstado = { ATIVO: 'Ativa', SUSPENSO: 'Suspensa' };

/* ------------------------------------------------------------------
   Componente da página
   ------------------------------------------------------------------ */

export default function Conta() {
  // useSessao dá:
  //   - utilizador: os dados (primeiro do localStorage, depois confirmados no GET /auth/perfil);
  //   - sair: termina a sessão (usado pelo botão do menu);
  //   - atualizarSessao: guarda o utilizador novo depois de uma alteração.
  const { utilizador, terminarSessao: sair, atualizarUtilizador: atualizarSessao } = useAuth();

  // ---- Estado da página ----
  const [aEditar, setAEditar] = useState(false);           // qual dos dois modos está visível
  const [form, setForm] = useState(paraFormulario(null));  // o que está escrito nos campos
  const [erros, setErros] = useState({});                  // erros por campo, como vêm da API
  const [erroGeral, setErroGeral] = useState('');          // erro que não pertence a nenhum campo
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [aEnviar, setAEnviar] = useState(false);           // pedido a decorrer → botão desativado

  // ---- Entrar e sair do modo de edição ----

  const comecarEdicao = () => {
    // Preenche o formulário com os dados ATUAIS no momento do clique.
    // (Se fosse só no useState inicial, o formulário podia ficar com dados antigos.)
    setForm(paraFormulario(utilizador));
    setErros({});
    setErroGeral('');
    setMensagemSucesso('');
    setAEditar(true);
  };

  const cancelarEdicao = () => {
    // Descarta tudo o que foi escrito: os dados originais não foram tocados.
    setErros({});
    setErroGeral('');
    setAEditar(false);
  };

  // ---- Escrever num campo (igual ao "alterar" do Registo) ----

  const alterar = (e) => {
    const { name, value } = e.target;
    // Copia o formulário (...anterior) e muda só o campo onde se escreveu ([name])
    setForm((anterior) => ({ ...anterior, [name]: value }));
    // Se este campo tinha um erro, apaga-o enquanto o utilizador o corrige
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  // ---- Guardar ----

  const guardar = async (e) => {
    e.preventDefault(); // impede o formulário de recarregar a página
    setErros({});
    setErroGeral('');

    // 1. Descobre o que mudou
    const alteracoes = calcularAlteracoes(form, utilizador);

    // Nada mudou? Não vale a pena incomodar o servidor: volta ao modo de leitura.
    if (Object.keys(alteracoes).length === 0) {
      setAEditar(false);
      return;
    }

    setAEnviar(true);

    try {
      // 2. Envia só as alterações. Um campo apagado vai como '' e o back-end
      //    transforma-o em null (o vazioParaNull do middleware).
      const { ok, status, corpo } = await atualizarPerfil(alteracoes);

      // 200: guardado
      if (ok) {
        // A API devolve o utilizador já atualizado 
        atualizarSessao(corpo.dados.utilizador);
        setMensagemSucesso('Os seus dados foram atualizados.');
        setAEditar(false);
        return;
      }

      // 400: erros de validação (Zod) ou código postal inexistente.
      // "erros" vem por campo e aparece por baixo de cada input;
      // "mensagem" (ex.: "Indique pelo menos um campo") aparece no topo.
      if (status === 400) {
        setErros(corpo.erros ?? {});
        if (corpo.mensagem) setErroGeral(corpo.mensagem);
        return;
      }

      // 401: a sessão expirou enquanto o utilizador estava na página → volta ao login
      if (status === 401) {
        sair();
        return;
      }

      // Outro erro (404, 500...)
      setErroGeral(corpo.mensagem ?? 'Não foi possível guardar as alterações. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      // Corre sempre, aconteça o que acontecer: volta a ativar o botão
      setAEnviar(false);
    }
  };

  // ---- Ajuda para os <input>: liga cada campo ao seu valor, erro e função ----
  // Evita repetir as mesmas 6 propriedades em todos os campos.
  const propsCampo = (nome) => ({
    id: nome,
    name: nome,
    value: form[nome],
    onChange: alterar,
    className: classesInput(erros[nome]),
    'aria-invalid': !!erros[nome],
    'aria-describedby': erros[nome] ? `${nome}-erro` : undefined,
  });


  return (
    <AppLayout caminhoAtual="Conta" utilizador={utilizador} aoSair={sair}>
      <h1 className="titulo-pagina sm:text-3xl">A sua conta</h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        Consulte e atualize os seus dados pessoais.
      </p>

      {/* Mensagem verde depois de guardar (só no modo de leitura) */}
      {!aEditar && <AlertaSucesso>{mensagemSucesso}</AlertaSucesso>}

      {/* Enquanto ainda não há dados (primeira visita sem localStorage) */}
      {!utilizador ? (
        <section className="cartao mt-6">
          <p className="text-sm text-secundario">A carregar os seus dados…</p>
        </section>
      ) : (
        <>
          {/* ============ Cartão 1: Dados pessoais ============ */}
          <section className="cartao mt-6" aria-labelledby="titulo-dados">
            {/* Título do cartão + botão "Editar" (só no modo de leitura) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="titulo-dados" className="titulo-seccao">
                Dados pessoais
              </h2>
              {!aEditar && (
                <button type="button" onClick={comecarEdicao} className="botao-secundario">
                  Editar dados
                </button>
              )}
            </div>

            {aEditar ? (
              /* ---------------- MODO DE EDIÇÃO ---------------- */
              <form onSubmit={guardar} noValidate className="mt-6">
                <AlertaErro>{erroGeral}</AlertaErro>

                {/* Em telemóveis: uma coluna. A partir de "sm": duas colunas. */}
                <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* sm:col-span-2 → o nome ocupa as duas colunas */}
                  <div className="sm:col-span-2">
                    <Campo id="nomeCompleto" label="Nome completo" erro={erros.nomeCompleto}>
                      {/* autoFocus: o cursor vai logo para o primeiro campo */}
                      <input {...propsCampo('nomeCompleto')} type="text" autoComplete="name" autoFocus />
                    </Campo>
                  </div>

                  {/* O email aparece, mas não se pode alterar aqui (exige confirmação) */}
                  <div className="sm:col-span-2">
                    <Campo
                      id="email"
                      label="Email"
                    >
                      <input
                        id="email"
                        type="email"
                        value={utilizador.email}
                        disabled
                        className={`${classesInput()} cursor-not-allowed bg-desativado text-texto-desativado`}
                        aria-describedby="email-ajuda"
                      />
                    </Campo>
                  </div>

                  <Campo id="telefone" label="Telefone" erro={erros.telefone}>
                    {/* type="tel" e inputMode="tel" mostram o teclado numérico no telemóvel */}
                    <input
                      {...propsCampo('telefone')}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="912 345 678"
                    />
                  </Campo>

                  <Campo
                    id="codPostal"
                    label="Código postal"
                    erro={erros.codPostal}
                    ajuda="Formato 0000-000."
                  >
                    <input
                      {...propsCampo('codPostal')}
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="1000-001"
                      maxLength={8}
                    />
                  </Campo>

                  <div className="sm:col-span-2">
                    <Campo id="moradaLn1" label="Morada" erro={erros.moradaLn1}>
                      <input
                        {...propsCampo('moradaLn1')}
                        type="text"
                        autoComplete="address-line1"
                        placeholder="Rua, número"
                      />
                    </Campo>
                  </div>

                  <div className="sm:col-span-2">
                    <Campo id="moradaLn2" label="Morada (linha 2)" erro={erros.moradaLn2}>
                      <input
                        {...propsCampo('moradaLn2')}
                        type="text"
                        autoComplete="address-line2"
                        placeholder="Andar, porta (opcional)"
                      />
                    </Campo>
                  </div>
                </div>

                <p className="mt-4 text-apoio text-secundario">
                  Para apagar um dado opcional, deixe o campo vazio.
                </p>

                {/* Botões: em coluna no telemóvel (o principal primeiro), em linha a partir de "sm" */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cancelarEdicao}
                    disabled={aEnviar}
                    className="botao-secundario order-2 sm:order-1"
                  >
                    Cancelar
                  </button>
                  <button type="submit" disabled={aEnviar} className="botao-principal order-1 sm:order-2">
                    {aEnviar ? 'A guardar…' : 'Guardar alterações'}
                  </button>
                </div>
              </form>
            ) : (
              /* ---------------- MODO DE LEITURA ---------------- */
              // <dl> é a lista de "termo → valor" do HTML: <dt> é o rótulo, <dd> o valor.
              // Os leitores de ecrã leem cada par como uma unidade.
              <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-apoio text-secundario">Nome completo</dt>
                  <dd className="mt-1 text-sm font-medium">{utilizador.nomeCompleto}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-apoio text-secundario">Email</dt>
                  {/* break-all: um email comprido parte a linha em vez de sair do ecrã */}
                  <dd className="mt-1 break-all text-sm font-medium">{utilizador.email}</dd>
                </div>
                <div>
                  <dt className="text-apoio text-secundario">Telefone</dt>
                  <dd className="mt-1 text-sm font-medium">{valorOuVazio(utilizador.telefone)}</dd>
                </div>
                <div>
                  <dt className="text-apoio text-secundario">Código postal</dt>
                  <dd className="mt-1 text-sm font-medium">{valorOuVazio(utilizador.codPostal)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-apoio text-secundario">Morada</dt>
                  <dd className="mt-1 text-sm font-medium">
                    {utilizador.moradaLn1 ? (
                      <>
                        {utilizador.moradaLn1}
                        {/* A segunda linha só aparece se existir */}
                        {utilizador.moradaLn2 && <span className="block">{utilizador.moradaLn2}</span>}
                      </>
                    ) : (
                      valorOuVazio(null)
                    )}
                  </dd>
                </div>
              </dl>
            )}
          </section>

            <AlterarPalavraPasse />

          {/* ============ Cartão 2: Informação da conta (só leitura) ============ */}
          <section className="cartao mt-6" aria-labelledby="titulo-info">
            <h2 id="titulo-info" className="titulo-seccao">
              Informação da conta
            </h2>
            {/* Em telemóveis: uma coluna. A partir de "md": três colunas. */}
            <dl className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <dt className="text-apoio text-secundario">Estado da conta</dt>
                <dd className="mt-1 text-sm font-medium">
                  {nomesEstado[utilizador.estado] ?? utilizador.estado}
                </dd>
              </div>
              <div>
                <dt className="text-apoio text-secundario">Saldo para reservas</dt>
                <dd className="mt-1 text-sm font-medium">{utilizador.saldo ?? 0} pontos</dd>
              </div>
              <div>
                <dt className="text-apoio text-secundario">Membro desde</dt>
                <dd className="mt-1 text-sm font-medium">{formatarData(utilizador.criadoEm)}</dd>
              </div>
            </dl>
            <p className="mt-5 text-apoio text-secundario">
              Estes dados são geridos pela plataforma e não podem ser alterados aqui.
            </p>
          </section>
        </>
      )}
    </AppLayout>
  );
}

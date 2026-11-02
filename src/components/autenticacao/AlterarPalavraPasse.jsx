import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { alterarPalavraPasse } from '../../services/auth.service.js';
import {
  Campo,
  InputPalavraPasse,
  AlertaErro,
  AlertaSucesso,
} from '../gerais/CamposFormulario.jsx';

// Valores iniciais do formulário. Fica fora do componente para ser reutilizado
// sempre que for preciso "limpar" os campos.
const FORMULARIO_VAZIO = {
  palavraPasseAtual: '',
  novaPalavraPasse: '',
  confirmarPalavraPasse: '',
};

export default function AlterarPalavraPasse() {
  // Do AuthContext precisamos de:
  //   - utilizador: para o campo escondido do email (ver mais abaixo);
  //   - terminarSessao: se a sessão expirar enquanto o utilizador está no formulário.
  const { utilizador, terminarSessao } = useAuth();

  // ---- Estado do componente ----
  const [aberto, setAberto] = useState(false);              // formulário visível?
  const [form, setForm] = useState(FORMULARIO_VAZIO);       // o que está escrito nos três campos
  const [erros, setErros] = useState({});                   // erros por campo, como vêm da API
  const [erroGeral, setErroGeral] = useState('');           // erro sem campo (ex.: sem ligação)
  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [aEnviar, setAEnviar] = useState(false);            // pedido a decorrer → botões desativados

  // ---- Abrir e fechar o formulário ----

  const abrir = () => {
    setMensagemSucesso(''); // esconde o "alterada com sucesso" de uma alteração anterior
    setAberto(true);
  };

  const fechar = () => {
    // Limpa tudo: as palavras-passe não devem ficar guardadas no estado depois de fechar
    setForm(FORMULARIO_VAZIO);
    setErros({});
    setErroGeral('');
    setAberto(false);
  };

  // ---- Escrever num campo (igual ao "alterar" do Registo e da Conta) ----

  const alterar = (e) => {
    const { name, value } = e.target;
    // Copia o formulário (...anterior) e muda só o campo onde se escreveu ([name])
    setForm((anterior) => ({ ...anterior, [name]: value }));
    // Apaga o erro deste campo enquanto o utilizador o corrige
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  // ---- Guardar ----

  const guardar = async (e) => {
    e.preventDefault(); // impede o formulário de recarregar a página
    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {
      // Envia os três campos. É o back-end que confirma se a palavra-passe atual está certa.
      const { ok, status, corpo } = await alterarPalavraPasse(form);

      // 200: alterada → limpa e fecha o formulário, e mostra a mensagem verde
      if (ok) {
        fechar();
        setMensagemSucesso(corpo.mensagem ?? 'Palavra-passe alterada com sucesso.');
        return;
      }

      // 400: erros por campo. Inclui o "A palavra-passe atual está incorreta."
      // (o back-end usa 400 e não 401 de propósito, para não terminar a sessão)
      if (status === 400) {
        setErros(corpo.erros ?? {});
        if (corpo.mensagem) setErroGeral(corpo.mensagem);
        return;
      }

      // 401: a sessão expirou → volta ao login
      if (status === 401) {
        terminarSessao();
        return;
      }

      // Outro erro (404, 500...)
      setErroGeral(corpo.mensagem ?? 'Não foi possível alterar a palavra-passe. Tente novamente.');
    } catch {
      // Só acontece quando o pedido nem chega ao servidor
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      // Corre sempre: volta a ativar os botões
      setAEnviar(false);
    }
  };


  return (
    <section className="cartao mt-6" aria-labelledby="titulo-seguranca">
      {/* Título + botão "Alterar palavra-passe" (só quando o formulário está fechado) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="titulo-seguranca" className="titulo-seccao">
            Segurança
          </h2>
          <p className="mt-1 text-sm text-secundario">
            Para alterar a palavra-passe, precisa de indicar a atual.
          </p>
        </div>
        {!aberto && (
          <button type="button" onClick={abrir} className="botao-secundario">
            Alterar palavra-passe
          </button>
        )}
      </div>

      {/* Mensagem verde depois de alterar (só com o formulário fechado) */}
      {!aberto && <AlertaSucesso>{mensagemSucesso}</AlertaSucesso>}

      {aberto && (
        <form onSubmit={guardar} noValidate className="mt-6">
          <AlertaErro>{erroGeral}</AlertaErro>

          <input
            type="email"
            name="email"
            autoComplete="username"
            value={utilizador?.email ?? ''}
            readOnly
            hidden
          />

          {/* max-w-md: os campos não ficam demasiado largos em ecrãs grandes */}
          <div className="mt-2 max-w-md space-y-4">
            <Campo id="palavraPasseAtual" label="Palavra-passe atual" erro={erros.palavraPasseAtual}>
              {/* "current-password": o browser pode sugerir a palavra-passe guardada */}
              <InputPalavraPasse
                id="palavraPasseAtual"
                placeholder="Introduza a palavra-passe atual"
                autoComplete="current-password"
                value={form.palavraPasseAtual}
                onChange={alterar}
                erro={erros.palavraPasseAtual}
              />
            </Campo>

            <Campo
              id="novaPalavraPasse"
              label="Nova palavra-passe"
              erro={erros.novaPalavraPasse}
              ajuda="Pelo menos 8 caracteres, uma letra maiúscula e um número."
            >
              {/* "new-password": o browser pode sugerir uma palavra-passe forte */}
              <InputPalavraPasse
                id="novaPalavraPasse"
                placeholder="Crie uma nova palavra-passe"
                autoComplete="new-password"
                value={form.novaPalavraPasse}
                onChange={alterar}
                erro={erros.novaPalavraPasse}
              />
            </Campo>

            <Campo
              id="confirmarPalavraPasse"
              label="Confirmar nova palavra-passe"
              erro={erros.confirmarPalavraPasse}
            >
              <InputPalavraPasse
                id="confirmarPalavraPasse"
                placeholder="Repita a nova palavra-passe"
                autoComplete="new-password"
                value={form.confirmarPalavraPasse}
                onChange={alterar}
                erro={erros.confirmarPalavraPasse}
              />
            </Campo>
          </div>

          {/* Botões: em coluna no telemóvel (o principal primeiro), em linha a partir de "sm" */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={fechar}
              disabled={aEnviar}
              className="botao-secundario order-2 sm:order-1"
            >
              Cancelar
            </button>
            <button type="submit" disabled={aEnviar} className="botao-principal order-1 sm:order-2">
              {aEnviar ? 'A alterar…' : 'Alterar palavra-passe'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

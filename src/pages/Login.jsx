import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../services/auth.service.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";

import ErroPapeis from "../components/autenticacao/ErroPapeis.jsx";
import AuthLayout from "../components/layouts/AuthLayout.jsx";
import {
  Campo,
  classesInput,
  InputPalavraPasse,
  AlertaErro,
  AlertaSucesso,
  BotaoPrincipal,
} from "../components/gerais/CamposFormulario.jsx";
import PapelModal from "../components/autenticacao/PapelModal.jsx";
import { paginaInicial } from "../components/autenticacao/paginaInicial.js";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSessao, token } = useAuth();
  const { papeis, aValidarPapeis, erroPapeis, podeTrocarPerfil, perfilAtual } =
    usePapeis();

  // Mensagem enviada pela página de registo ("Conta criada com sucesso...")
  const mensagemSucesso = location.state?.mensagem;

  const [form, setForm] = useState({ email: "", palavraPasse: "" });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const [aEscolherPerfil, setAEscolherPerfil] = useState(false);
  const [perfilConfirmado, setPerfilConfirmado] = useState(false); // já escolheu no PapelModal
  const [jaTinhaSessao] = useState(() => Boolean(token));

  useEffect(() => {
    if (!token) {
      setAEscolherPerfil(false);
      setPerfilConfirmado(false);
      return;
    }
    if (!token) return;
    if (aValidarPapeis || erroPapeis) return; // espera pelos papéis

    if (papeis.length > 1 && !perfilConfirmado) return;
    if (papeis.length > 0 && !perfilAtual) return;

    setAEscolherPerfil(false);
    navigate(paginaInicial(perfilAtual), { replace: true });
  }, [
    token,
    aEscolherPerfil,
    perfilConfirmado,
    aValidarPapeis,
    erroPapeis,
    papeis.length,
    perfilAtual,
    navigate,
  ]);

  useEffect(() => {
  if (!jaTinhaSessao || !token) return;
  if (aValidarPapeis || erroPapeis) return; // espera pelos papéis

  // Vários perfis e nenhum escolhido: abre o modal; o efeito 1 trata do resto
  if (papeis.length > 0 && !perfilAtual) {
    setAEscolherPerfil(true);
    return;
  }

  navigate(paginaInicial(perfilAtual), { replace: true });
}, [jaTinhaSessao, token, aValidarPapeis, erroPapeis, papeis.length, perfilAtual, navigate]);

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name])
      setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
    if (erroGeral) setErroGeral("");
  };

  const submeter = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral("");
    setAEnviar(true);

    try {
      const { ok, status, corpo } = await login(form);

      // 200: guarda o token e os dados do utilizador e entra na plataforma
      if (ok) {
        iniciarSessao(corpo.dados.utilizador, corpo.dados.token);

        setAEscolherPerfil(true);
        return;
      }

      // 400: erros de validação do Zod, um por campo
      if (status === 400 && corpo.erros) {
        setErros(corpo.erros);
        return;
      }

      // 401 (credenciais erradas), 403 (conta suspensa) ou outro erro
      setErroGeral(
        corpo.mensagem ?? "Não foi possível iniciar sessão. Tente novamente.",
      );
    } catch {
      setErroGeral(
        "Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.",
      );
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <>
      <AuthLayout
        pergunta="Ainda não tem conta?"
        acao={{ texto: "Criar conta", para: "/registo" }}
      >
        <p className="text-apoio font-medium uppercase tracking-wide text-principal">
          Bem-vindo à Colheita Ativa
        </p>
        <h1 className="titulo-pagina mt-2">Iniciar sessão</h1>
        <p className="mt-2 text-sm leading-relaxed text-secundario">
          Aceda à sua conta para acompanhar a sua participação ou candidatar-se
          a uma horta.
        </p>

        {!erroGeral && <AlertaSucesso>{mensagemSucesso}</AlertaSucesso>}
        <AlertaErro>{erroGeral}</AlertaErro>

        <form onSubmit={submeter} noValidate className="mt-6 space-y-4">
          <Campo id="email" label="Email" erro={erros.email}>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="nome@exemplo.pt"
              value={form.email}
              onChange={alterar}
              className={classesInput(erros.email)}
              aria-invalid={!!erros.email}
              aria-describedby={erros.email ? "email-erro" : undefined}
            />
          </Campo>

          <div>
            <Campo
              id="palavraPasse"
              label="Palavra-passe"
              erro={erros.palavraPasse}
            >
              <InputPalavraPasse
                id="palavraPasse"
                placeholder="Introduza a sua palavra-passe"
                autoComplete="current-password"
                value={form.palavraPasse}
                onChange={alterar}
                erro={erros.palavraPasse}
              />
            </Campo>
            <div className="mt-2 flex justify-end">
              <Link
                to="/recuperar-palavra-passe"
                className="py-1 text-apoio font-semibold text-principal hover:underline"
              >
                Esqueceu-se da palavra-passe?
              </Link>
            </div>
          </div>

          <BotaoPrincipal
            aEnviar={aEnviar || aEscolherPerfil}
            texto="Iniciar sessão"
            textoAEnviar="A entrar…"
          />
        </form>

        {aEscolherPerfil && token && (
          <>
            {aValidarPapeis && (
              <p role="status" className="mt-4 text-sm text-secundario">
                A obter os seus perfis...
              </p>
            )}

            <ErroPapeis />
          </>
        )}

        <p className="mt-5 text-center text-sm text-secundario">
          Ainda não tem conta?{" "}
          <Link
            to="/registo"
            className="font-semibold text-principal hover:underline"
          >
            Criar conta
          </Link>
        </p>
      </AuthLayout>

      <PapelModal
        aberto={
          aEscolherPerfil &&
          Boolean(token) &&
          podeTrocarPerfil &&
          !perfilConfirmado
        }
        aoConfirmar={() => setPerfilConfirmado(true)}
      />
    </>
  );
}

// src/pages/Registo.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registar } from "../services/auth.service.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePapeis } from "../context/PapelContext.jsx";
import { paginaInicial } from "../components/autenticacao/paginaInicial.js";
import AuthLayout from "../components/layouts/AuthLayout.jsx";
import {
  Campo,
  MensagemErro,
  classesInput,
  InputPalavraPasse,
  AlertaErro,
  BotaoPrincipal,
} from "../components/gerais/CamposFormulario.jsx";

const estadoInicial = {
  nomeCompleto: "",
  email: "",
  palavraPasse: "",
  confirmarPalavraPasse: "",
  aceitaTermos: false,
};

export default function Registo() {
  const navigate = useNavigate();
  const [form, setForm] = useState(estadoInicial);
  const [erros, setErros] = useState({}); // { campo: ['mensagem'] }, como vem da API
  const [erroGeral, setErroGeral] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const { token } = useAuth();
  const { perfilAtual } = usePapeis();
  const [jaTinhaSessao] = useState(() => Boolean(token));

  useEffect(() => {
  if (jaTinhaSessao && token) navigate("/login", { replace: true });
}, [jaTinhaSessao, token, navigate]);

  const alterar = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (erros[name])
      setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  const submeter = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral("");
    setAEnviar(true);

    try {
      const { ok, status, corpo } = await registar(form);

      // 201: conta criada → vai para o login com uma mensagem de sucesso
      if (ok) {
        navigate("/login", {
          state: {
            mensagem: "Conta criada com sucesso. Já pode iniciar sessão.",
          },
        });
        return;
      }

      // 400: erros de validação do Zod, um por campo
      if (status === 400 && corpo.erros) {
        setErros(corpo.erros);
        return;
      }

      // 409: email já registado → mostra o erro no campo do email
      if (status === 409) {
        setErros({ email: [corpo.mensagem] });
        return;
      }

      setErroGeral(
        corpo.mensagem ?? "Não foi possível criar a conta. Tente novamente.",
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
    <AuthLayout
      pergunta="Já tem conta?"
      acao={{ texto: "Iniciar sessão", para: "/login" }}
    >
      <p className="text-apoio font-medium uppercase tracking-wide text-principal">
        Registo individual
      </p>
      <h1 className="titulo-pagina mt-2">Criar conta</h1>
      <p className="mt-2 text-sm leading-relaxed text-secundario">
        Qualquer pessoa pode criar conta. O registo não atribui participação
        numa horta.
      </p>

      <AlertaErro>{erroGeral}</AlertaErro>

      <form onSubmit={submeter} noValidate className="mt-6 space-y-4">
        <Campo id="nomeCompleto" label="Nome" erro={erros.nomeCompleto}>
          <input
            id="nomeCompleto"
            name="nomeCompleto"
            type="text"
            autoComplete="name"
            placeholder="O seu nome completo"
            value={form.nomeCompleto}
            onChange={alterar}
            className={classesInput(erros.nomeCompleto)}
            aria-invalid={!!erros.nomeCompleto}
            aria-describedby={
              erros.nomeCompleto ? "nomeCompleto-erro" : undefined
            }
          />
        </Campo>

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

        <Campo
          id="palavraPasse"
          label="Palavra-passe"
          erro={erros.palavraPasse}
        >
          <InputPalavraPasse
            id="palavraPasse"
            placeholder="Crie uma palavra-passe"
            autoComplete="new-password"
            value={form.palavraPasse}
            onChange={alterar}
            erro={erros.palavraPasse}
          />
        </Campo>

        <Campo
          id="confirmarPalavraPasse"
          label="Confirmar palavra-passe"
          erro={erros.confirmarPalavraPasse}
        >
          <InputPalavraPasse
            id="confirmarPalavraPasse"
            placeholder="Repita a palavra-passe"
            autoComplete="new-password"
            value={form.confirmarPalavraPasse}
            onChange={alterar}
            erro={erros.confirmarPalavraPasse}
          />
        </Campo>

        <div>
          <label className="flex items-start gap-2 text-sm text-secundario">
            <input
              type="checkbox"
              name="aceitaTermos"
              checked={form.aceitaTermos}
              onChange={alterar}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-contorno accent-principal"
              aria-invalid={!!erros.aceitaTermos}
              aria-describedby={
                erros.aceitaTermos ? "aceitaTermos-erro" : undefined
              }
            />
            <span>
              Li e aceito os{" "}
              <Link
                to="/termos"
                className="font-medium text-principal hover:underline"
              >
                Termos de Utilização
              </Link>{" "}
              e a{" "}
              <Link
                to="/privacidade"
                className="font-medium text-principal hover:underline"
              >
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          <MensagemErro id="aceitaTermos-erro" erro={erros.aceitaTermos} />
        </div>

        <div className="pt-2">
          <BotaoPrincipal
            aEnviar={aEnviar}
            texto="Criar conta"
            textoAEnviar="A criar conta…"
          />
        </div>
      </form>

      <p className="mt-5 text-center text-sm text-secundario">
        Já tem conta?{" "}
        <Link
          to="/login"
          className="font-semibold text-principal hover:underline"
        >
          Iniciar sessão
        </Link>
      </p>
    </AuthLayout>
  );
}

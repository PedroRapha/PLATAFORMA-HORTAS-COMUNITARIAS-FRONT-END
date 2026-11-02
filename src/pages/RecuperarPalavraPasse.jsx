// src/pages/RecuperarPalavraPasse.jsx
// RF007, passo 1: o utilizador indica o email e recebe o link.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pedirRecuperacao } from '../services/auth.service.js';
import AuthLayout from '../components/layouts/AuthLayout.jsx';
import { Campo, classesInput, AlertaErro, BotaoPrincipal } from '../components/gerais/CamposFormulario.jsx';
import { IconeSetaEsquerda, IconeEnvelope } from '../components/gerais/Icones.jsx';

export default function RecuperarPalavraPasse() {
  const [email, setEmail] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const submeter = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {
      const { ok, status, corpo } = await pedirRecuperacao(email);

      // 200: a API responde sempre igual, exista ou não a conta
      if (ok) {
        setEnviado(true);
        return;
      }

      if (status === 400 && corpo.erros) {
        setErros(corpo.erros);
        return;
      }

      setErroGeral(corpo.mensagem ?? 'Não foi possível enviar as instruções. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <AuthLayout pergunta="Ainda não tem conta?" acao={{ texto: 'Criar conta', para: '/registo' }}>
      <p className="text-apoio font-medium uppercase tracking-wide text-principal">
        Recuperar o acesso
      </p>

      {enviado ? (
        /* Depois do envio: mensagem de confirmação em vez do formulário */
        <div role="status">
          <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-cartao bg-suave text-principal">
            <IconeEnvelope tamanho={22} />
          </span>
          <h1 className="titulo-pagina mt-4">Verifique o seu email</h1>
          <p className="mt-2 text-sm leading-relaxed text-secundario">
            Se existir uma conta associada a <strong className="break-all text-texto">{email}</strong>,
            vai receber um link para definir uma nova palavra-passe. O link é válido durante 30
            minutos.
          </p>
          <p className="mt-4 text-apoio leading-relaxed text-secundario">
            Não recebeu nada? Consulte a pasta de correio não solicitado ou{' '}
            <button
              type="button"
              onClick={() => setEnviado(false)}
              className="font-semibold text-principal hover:underline"
            >
              tente novamente
            </button>
            .
          </p>
        </div>
      ) : (
        <>
          <h1 className="titulo-pagina mt-2">Recuperar palavra-passe</h1>
          <p className="mt-2 text-sm leading-relaxed text-secundario">
            Introduza o email da sua conta. Enviaremos instruções para definir uma nova
            palavra-passe.
          </p>

          <AlertaErro>{erroGeral}</AlertaErro>

          <form onSubmit={submeter} noValidate className="mt-6 space-y-5">
            <Campo id="email" label="Email" erro={erros.email}>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nome@exemplo.pt"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (erros.email) setErros({});
                }}
                className={classesInput(erros.email)}
                aria-invalid={!!erros.email}
                aria-describedby={erros.email ? 'email-erro' : undefined}
              />
            </Campo>

            <BotaoPrincipal aEnviar={aEnviar} texto="Enviar instruções" textoAEnviar="A enviar…" />
          </form>

          <p className="mt-6 text-apoio leading-relaxed text-secundario">
            Após o envio, consulte a sua caixa de entrada e a pasta de correio não solicitado.
          </p>
        </>
      )}

      <div className="mt-6 flex justify-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 py-1 text-sm font-semibold text-principal hover:underline"
        >
          <IconeSetaEsquerda tamanho={16} />
          Voltar a iniciar sessão
        </Link>
      </div>
    </AuthLayout>
  );
}

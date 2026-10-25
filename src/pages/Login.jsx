import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/auth.service.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import {
  Campo,
  classesInput,
  InputPalavraPasse,
  AlertaErro,
  AlertaSucesso,
  BotaoPrincipal,
} from '../components/CamposFormulario.jsx';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { iniciarSessao } = useAuth();

  // Mensagem enviada pela página de registo ("Conta criada com sucesso...")
  const mensagemSucesso = location.state?.mensagem;

  const [form, setForm] = useState({ email: '', palavraPasse: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
    if (erroGeral) setErroGeral('');
  };

  const submeter = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {
      const { ok, status, corpo } = await login(form);

      // 200: guarda o token e os dados do utilizador e entra na plataforma
      if (ok) {
        iniciarSessao(
          corpo.dados.utilizador,
          corpo.dados.token
        );

        navigate('/painel', { replace: true });
        return;
      }

      // 400: erros de validação do Zod, um por campo
      if (status === 400 && corpo.erros) {
        setErros(corpo.erros);
        return;
      }

      // 401 (credenciais erradas), 403 (conta suspensa) ou outro erro
      setErroGeral(corpo.mensagem ?? 'Não foi possível iniciar sessão. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <AuthLayout pergunta="Ainda não tem conta?" acao={{ texto: 'Criar conta', para: '/registo' }}>
      <p className="text-xs font-medium uppercase tracking-wide text-[#3f6b4c]">
        Bem-vindo à Colheita Ativa
      </p>
      <h1 className="mt-2 text-2xl font-semibold">Iniciar sessão</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6b766d]">
        Aceda à sua conta para acompanhar a sua participação ou candidatar-se a uma horta.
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
            aria-describedby={erros.email ? 'email-erro' : undefined}
          />
        </Campo>

        <div>
          <Campo id="palavraPasse" label="Palavra-passe" erro={erros.palavraPasse}>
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
              className="py-1 text-xs font-semibold text-[#3f6b4c] hover:underline"
            >
              Esqueceu-se da palavra-passe?
            </Link>
          </div>
        </div>

        <BotaoPrincipal aEnviar={aEnviar} texto="Iniciar sessão" textoAEnviar="A entrar…" />
      </form>

      <p className="mt-5 text-center text-sm text-[#6b766d]">
        Ainda não tem conta?{' '}
        <Link to="/registo" className="font-semibold text-[#3f6b4c] hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}

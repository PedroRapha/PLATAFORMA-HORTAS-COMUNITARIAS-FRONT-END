// src/pages/RedefinirPalavraPasse.jsx
// RF007, passo 2: a página aberta pelo link do email (/redefinir-palavra-passe?token=...).
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { redefinirPalavraPasse } from '../services/auth.service.js';
import AuthLayout from '../components/layouts/AuthLayout.jsx';
import { Campo, InputPalavraPasse, AlertaErro, BotaoPrincipal } from '../components/gerais/CamposFormulario.jsx';
import { IconeSetaEsquerda } from '../components/gerais/Icones.jsx';

export default function RedefinirPalavraPasse() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const token = parametros.get('token'); // lê o ?token= do URL

  const [form, setForm] = useState({ palavraPasse: '', confirmarPalavraPasse: '' });
  const [erros, setErros] = useState({});
  const [linkInvalido, setLinkInvalido] = useState(!token);
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  const submeter = async (e) => {
    e.preventDefault();
    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {
      const { ok, status, corpo } = await redefinirPalavraPasse({ token, ...form });

      if (ok) {
        navigate('/login', {
          replace: true,
          state: { mensagem: 'Palavra-passe alterada com sucesso. Já pode iniciar sessão.' },
        });
        return;
      }

      if (status === 400) {
        // Token mal formado (erro do Zod) ou expirado / já usado (mensagem do service)
        if (corpo.erros?.token || !corpo.erros) {
          setLinkInvalido(true);
          return;
        }
        setErros(corpo.erros);
        return;
      }

      setErroGeral(corpo.mensagem ?? 'Não foi possível alterar a palavra-passe. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <AuthLayout pergunta="Lembrou-se da palavra-passe?" acao={{ texto: 'Iniciar sessão', para: '/login' }}>
      <p className="text-apoio font-medium uppercase tracking-wide text-principal">
        Recuperar o acesso
      </p>

      {linkInvalido ? (
        <div role="alert">
          <h1 className="titulo-pagina mt-2">Link inválido ou expirado</h1>
          <p className="mt-2 text-sm leading-relaxed text-secundario">
            Este link já foi usado, expirou ou está incompleto. Os links de recuperação são válidos
            durante 30 minutos e só podem ser usados uma vez.
          </p>
          <Link
            to="/recuperar-palavra-passe"
            className="botao-principal mt-6 w-full"
          >
            Pedir um novo link
          </Link>
        </div>
      ) : (
        <>
          <h1 className="titulo-pagina mt-2">Definir nova palavra-passe</h1>
          <p className="mt-2 text-sm leading-relaxed text-secundario">
            Escolha uma palavra-passe com pelo menos 8 caracteres, uma letra maiúscula e um número.
          </p>

          <AlertaErro>{erroGeral}</AlertaErro>

          <form onSubmit={submeter} noValidate className="mt-6 space-y-4">
            <Campo id="palavraPasse" label="Nova palavra-passe" erro={erros.palavraPasse}>
              <InputPalavraPasse
                id="palavraPasse"
                placeholder="Crie uma nova palavra-passe"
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
                placeholder="Repita a nova palavra-passe"
                autoComplete="new-password"
                value={form.confirmarPalavraPasse}
                onChange={alterar}
                erro={erros.confirmarPalavraPasse}
              />
            </Campo>

            <div className="pt-2">
              <BotaoPrincipal aEnviar={aEnviar} texto="Guardar palavra-passe" textoAEnviar="A guardar…" />
            </div>
          </form>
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

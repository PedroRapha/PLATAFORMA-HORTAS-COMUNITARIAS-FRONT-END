// src/pages/PaginaInicial.jsx
// Página inicial do Utilizador com Conta, depois do login.
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { IconeInfo, IconeMais, IconePrancheta } from '../components/Icones.jsx';

const passos = [
  {
    titulo: 'Escolha uma horta',
    texto: 'A candidatura está sempre associada a uma horta comunitária.',
  },
  {
    titulo: 'Indique o papel',
    texto: 'Candidate-se como Utilizador de Talhão ou Colaborador.',
  },
  {
    titulo: 'Acompanhe a candidatura',
    texto: 'Consulte as suas candidaturas em "Minhas candidaturas".',
  },
];

export default function PaginaInicial() {
  const { utilizador, terminarSessao: sair } = useAuth();

  // "Sofia Martins" → "Sofia"
  const primeiroNome = utilizador?.nomeCompleto?.trim().split(/\s+/)[0] ?? '';

  return (
    <AppLayout
      caminhoAtual="Página inicial"
      etiqueta="Sem participação ativa"
      utilizador={utilizador}
      aoSair={sair}
    >
      <h1 className="titulo-pagina">
        Olá{primeiroNome ? `, ${primeiroNome}` : ''}.
      </h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        A sua conta está criada. Dê o próximo passo para participar numa horta comunitária.
      </p>

      {/* Aviso: ainda sem participação */}
      <div className="mt-6 flex gap-3 rounded-cartao bg-suave px-4 py-4 sm:mt-8 sm:px-5">
        <IconeInfo className="mt-0.5 shrink-0 text-principal" />
        <div>
          <p className="text-sm font-semibold text-principal">
            A sua conta ainda não tem participação ativa
          </p>
          <p className="mt-1 text-apoio leading-relaxed text-secundario sm:text-sm">
            Criar conta não atribui participação numa horta. Para participar, submeta uma
            candidatura a uma horta e ao papel pretendido.
          </p>
        </div>
      </div>

      {/* As suas candidaturas */}
      <section className="cartao mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="titulo-seccao">As suas candidaturas</h2>
          <span className="rounded-full bg-suave px-3 py-1 text-apoio text-secundario">
            Sem candidaturas
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-cartao bg-suave text-principal">
            <IconePrancheta tamanho={22} />
          </span>
          <div>
            <p className="text-lg">Ainda não tem candidaturas</p>
            <p className="mt-1 text-sm leading-relaxed text-secundario">
              Pode candidatar-se a uma horta como Utilizador de Talhão ou Colaborador. A
              candidatura é à horta, não a um talhão específico.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/candidaturas/nova"
            className="botao-principal"
          >
            <IconeMais tamanho={16} />
            Submeter candidatura
          </Link>
          <Link
            to="/candidaturas"
            className="botao-secundario"
          >
            Minhas candidaturas
          </Link>
        </div>
      </section>

      {/* Como começar */}
      <section className="mt-8">
        <h2 className="titulo-seccao">Como começar</h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {passos.map((passo, indice) => (
            <li key={passo.titulo} className="cartao">
              <span className="text-apoio text-secundario">{indice + 1}</span>
              <p className="mt-2 text-sm font-semibold">{passo.titulo}</p>
              <p className="mt-2 text-apoio leading-relaxed text-secundario">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </AppLayout>
  );
}

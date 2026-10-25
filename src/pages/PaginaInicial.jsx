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
      <h1 className="text-2xl font-semibold sm:text-3xl">
        Olá{primeiroNome ? `, ${primeiroNome}` : ''}.
      </h1>
      <p className="mt-2 text-sm text-[#5c685f] sm:text-base">
        A sua conta está criada. Dê o próximo passo para participar numa horta comunitária.
      </p>

      {/* Aviso: ainda sem participação */}
      <div className="mt-6 flex gap-3 rounded-lg bg-[#e7eee4] px-4 py-4 sm:mt-8 sm:px-5">
        <IconeInfo className="mt-0.5 shrink-0 text-[#2f5a3c]" />
        <div>
          <p className="text-sm font-semibold text-[#2f5a3c]">
            A sua conta ainda não tem participação ativa
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#4d5a50] sm:text-sm">
            Criar conta não atribui participação numa horta. Para participar, submeta uma
            candidatura a uma horta e ao papel pretendido.
          </p>
        </div>
      </div>

      {/* As suas candidaturas */}
      <section className="mt-6 rounded-lg border border-[#e5e9e3] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">As suas candidaturas</h2>
          <span className="rounded-full bg-[#eef1ec] px-3 py-1 text-xs text-[#5c685f]">
            Sem candidaturas
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#eef1ec] text-[#3f6b4c]">
            <IconePrancheta tamanho={22} />
          </span>
          <div>
            <p className="text-lg">Ainda não tem candidaturas</p>
            <p className="mt-1 text-sm leading-relaxed text-[#5c685f]">
              Pode candidatar-se a uma horta como Utilizador de Talhão ou Colaborador. A
              candidatura é à horta, não a um talhão específico.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/candidaturas/nova"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#3f6b4c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#355c41]"
          >
            <IconeMais tamanho={16} />
            Submeter candidatura
          </Link>
          <Link
            to="/candidaturas"
            className="inline-flex items-center justify-center rounded-md border border-[#d9dfd6] bg-white px-5 py-3 text-sm font-semibold text-[#2f5a3c] transition hover:bg-[#f3f6f1]"
          >
            Minhas candidaturas
          </Link>
        </div>
      </section>

      {/* Como começar */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Como começar</h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {passos.map((passo, indice) => (
            <li key={passo.titulo} className="rounded-lg border border-[#e5e9e3] bg-white p-5">
              <span className="text-xs text-[#6b766d]">{indice + 1}</span>
              <p className="mt-2 text-sm font-semibold">{passo.titulo}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#5c685f]">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </AppLayout>
  );
}

// src/components/AuthLayout.jsx
// Estrutura partilhada pelas páginas sem sessão (Login, Registo, Recuperação):
// cabeçalho, painel verde à esquerda, área do formulário e rodapé.
import { Link } from 'react-router-dom';
import { IconeRebento, IconePessoa, IconePrancheta } from './Icones.jsx';

export default function AuthLayout({ pergunta, acao, children }) {
  // pergunta: texto ao lado do botão do cabeçalho (ex.: "Já tem conta?")
  // acao:     { texto: 'Iniciar sessão', para: '/login' }
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1f2a22]">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between gap-4 border-b border-[#e5e9e3] px-4 py-3 sm:px-8 sm:py-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e7eee4] text-[#3f6b4c] sm:h-10 sm:w-10">
            <IconeRebento />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-base font-medium sm:text-lg">Colheita Ativa</span>
            <span className="hidden truncate text-xs text-[#6b766d] sm:block">
              Plataforma de Gestão de Hortas Comunitárias
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm text-[#6b766d] md:inline">{pergunta}</span>
          <Link
            to={acao.para}
            className="rounded-md border border-[#d9dfd6] px-3 py-2 text-sm font-semibold text-[#3f6b4c] transition hover:bg-[#f3f6f1] sm:px-4"
          >
            {acao.texto}
          </Link>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        {/* Painel lateral: escondido em telemóveis, visível a partir de tablets */}
        <aside className="hidden flex-col justify-between bg-[#e7eee4] px-8 py-12 md:flex md:w-[42%] lg:w-[39%] lg:px-12 lg:py-14">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#3f6b4c]">
              Hortas comunitárias
            </p>
            <h2 className="mt-5 max-w-sm text-3xl leading-tight text-[#2b3a2f] lg:text-4xl">
              Um espaço para cultivar em comunidade.
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-[#5c685f]">
              Acompanhe a sua participação nas hortas comunitárias, com a informação e as tarefas
              reunidas num só lugar.
            </p>
          </div>

          <div className="mt-12">
            <p className="text-sm">O primeiro passo é criar uma conta</p>
            <ul className="mt-5 space-y-5">
              <li className="flex gap-3">
                <IconePessoa className="mt-0.5 shrink-0 text-[#3f6b4c]" />
                <div>
                  <p className="text-sm font-semibold">Crie a sua conta</p>
                  <p className="mt-1 text-xs text-[#6b766d]">
                    O registo é individual e aberto a qualquer pessoa.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <IconePrancheta className="mt-0.5 shrink-0 text-[#3f6b4c]" />
                <div>
                  <p className="text-sm font-semibold">Candidate-se a uma horta</p>
                  <p className="mt-1 text-xs text-[#6b766d]">
                    Depois de iniciar sessão, pode submeter uma candidatura.
                  </p>
                </div>
              </li>
            </ul>
            <p className="mt-8 text-xs text-[#3f6b4c]">
              Criar conta não atribui participação numa horta.
            </p>
          </div>
        </aside>

        {/* Área do formulário */}
        <main className="flex flex-1 justify-center px-5 py-10 sm:px-8 sm:py-14 md:items-center">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>

      {/* Rodapé */}
      <footer className="flex flex-col gap-1 border-t border-[#e5e9e3] px-4 py-4 text-xs text-[#6b766d] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span>Colheita Ativa</span>
        <span>Cultivar a participação. Cuidar do que é comum.</span>
      </footer>
    </div>
  );
}

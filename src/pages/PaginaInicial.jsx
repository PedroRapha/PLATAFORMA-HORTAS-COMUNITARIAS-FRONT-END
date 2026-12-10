import { Link } from 'react-router-dom';
import CabecalhoPublico from '../components/inicio/CabecalhoPublico.jsx';
import {
  IconeBandeira,
  IconeChave,
  IconeEscudo,
  IconeFolha,
  IconeMais,
  IconeMoeda,
  IconePessoas,
  IconeRegador,
  IconeSeta,
  IconeTelemovel,
  IconeVisto,
} from '../components/inicio/IconesInicio.jsx';
import { FUNCIONALIDADES, LIGACOES, PAPEIS, PASSOS, PERGUNTAS, PONTOS, REGRAS } from '../components/inicio/conteudosInicio.js';
import { IconeRebento } from '../components/gerais/Icones.jsx';

const FOTO = '../../public/horta-comunitaria.jpg'

// A largura e as margens de todas as secções
const CONTENTOR = 'mx-auto max-w-6xl px-4 sm:px-6 lg:px-8';

export default function PaginaInicial() {
  return (
    <div id="topo" className="min-h-screen bg-fundo text-texto">
      {/* Para quem navega com o teclado: salta o cabeçalho */}
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-controle focus:bg-superficie focus:px-4 focus:py-2 focus:shadow">
        Saltar para o conteúdo
      </a>

      <CabecalhoPublico />

      <main id="conteudo">
        <Abertura />
        <ComoFunciona />
        <Participar />
        <Funcionalidades />
        <Regras />
        <Perguntas />
        <ChamadaFinal />
      </main>

      <Rodape />
    </div>
  );
}

/* ------------------------------------------------------------------
   Abertura: o título, a frase e a fotografia (sem botões: estão no cabeçalho)
   ------------------------------------------------------------------ */

function Abertura() {
  return (
    <section className={`${CONTENTOR} grid items-center gap-10 pb-16 pt-8 sm:pt-12 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:pb-24 lg:pt-16`}>
      <div>
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[2.8rem] xl:text-[3.25rem]">
          Cultive a sua horta.
          <span className="block text-principal">Partilhe a comunidade.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-secundario">
          Candidate-se a um talhão ou a colaborar numa horta comunitária, organize as culturas e as tarefas, reserve ferramentas
          partilhadas e comunique problemas ao gestor, tudo num só lugar.
        </p>

        {/* Três garantias, legíveis (em vez dos selos pequenos) */}
        <ul className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3">
          {[
            { Icone: IconeMoeda, titulo: 'Gratuito', texto: 'Sem custos para participar' },
            { Icone: IconeTelemovel, titulo: 'No telemóvel', texto: 'Feito para usar na horta' },
            { Icone: IconeEscudo, titulo: 'Dados protegidos', texto: 'De acordo com o RGPD' },
          ].map(({ Icone, titulo, texto }) => (
            <li key={titulo} className="flex items-start gap-3 sm:flex-col sm:gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-controle bg-suave text-principal">
                <Icone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{titulo}</span>
                <span className="block text-sm text-secundario">{texto}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* A fotografia, com um cartão da aplicação por cima */}
      <div className="relative">
        <img
          src={FOTO}
          alt="Pessoas a cuidar de canteiros elevados numa horta comunitária"
          className="aspect-[4/3] w-full rounded-[20px] object-cover shadow-sm"
          width="880"
          height="660"
        />
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-cartao border border-contorno bg-superficie/95 px-4 py-3 shadow-lg backdrop-blur sm:-bottom-6 sm:left-6 lg:-left-8">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-controle bg-suave text-principal">
            <IconeFolha className="h-5 w-5" />
          </span>
          <span className="text-sm">
            <span className="flex items-baseline gap-2">
              <strong className="font-semibold">Talhão A-03</strong>
              <span className="text-apoio text-secundario">24 m²</span>
            </span>
            <span className="block text-secundario">Tomate e alface</span>
            <span className="mt-0.5 flex items-center gap-1 text-apoio font-semibold text-principal">
              <IconeRegador className="h-3.5 w-3.5" />
              Próxima rega: amanhã
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Título de secção (um só nível: título + frase, sem etiquetas numeradas)
   ------------------------------------------------------------------ */

function TituloSeccao({ id, titulo, texto, centrado = false }) {
  return (
    <div className={centrado ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <h2 id={id} className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {titulo}
      </h2>
      {texto && <p className="mt-3 text-lg leading-relaxed text-secundario">{texto}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------
   Como funciona: 4 passos (em linha no computador, em coluna no telemóvel)
   ------------------------------------------------------------------ */

function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="titulo-como-funciona" className="scroll-mt-16 border-y border-contorno bg-superficie py-16 sm:py-20">
      <div className={CONTENTOR}>
        <TituloSeccao id="titulo-como-funciona" titulo="Como funciona" texto="Da candidatura à primeira plantação, em quatro passos." />

        <ol className="mt-12 grid gap-0 lg:grid-cols-4 lg:gap-8">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="relative flex gap-4 pb-8 last:pb-0 lg:flex-col lg:pb-0">
              {/* A linha que liga os passos: vertical no telemóvel, horizontal no computador */}
              {i < PASSOS.length - 1 && (
                <span aria-hidden="true" className="absolute left-5 top-11 h-[calc(100%-2.75rem)] w-px bg-contorno lg:left-12 lg:top-5 lg:h-px lg:w-[calc(100%-1.5rem)]" />
              )}
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-principal text-sm font-semibold text-sobre-principal">
                {i + 1}
              </span>
              <div className="pt-1.5 lg:pt-0">
                <h3 className="text-lg font-semibold">{p.titulo}</h3>
                <p className="mt-1.5 leading-relaxed text-secundario">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Participar: os dois papéis a que se candidata (o Gestor fica numa nota à parte)
   ------------------------------------------------------------------ */

function Participar() {
  const ICONES = { ut: IconeFolha, col: IconePessoas };
  return (
    <section id="participar" aria-labelledby="titulo-participar" className="scroll-mt-16 py-16 sm:py-20">
      <div className={CONTENTOR}>
        <TituloSeccao id="titulo-participar" titulo="Duas formas de participar" texto="Escolha o papel na candidatura. A mesma pessoa pode ter papéis diferentes em hortas diferentes." />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {PAPEIS.map((p) => {
            const Icone = ICONES[p.chave];
            return (
              <article key={p.chave} className="flex flex-col rounded-[20px] border border-contorno bg-superficie p-6 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-cartao bg-suave text-principal">
                  <Icone className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-2xl font-semibold tracking-tight">{p.titulo}</h3>
                <p className="mt-1 text-secundario">{p.resumo}</p>
                <ul className="mt-5 space-y-3">
                  {p.pontos.map((ponto) => (
                    <li key={ponto} className="flex gap-3">
                      <IconeVisto className="mt-0.5 h-5 w-5 shrink-0 text-principal" />
                      <span className="leading-relaxed">{ponto}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* O Gestor não é uma opção da candidatura: explica-se à parte */}
        <aside className="mt-5 flex flex-col gap-3 rounded-[20px] border border-dashed border-contorno px-6 py-5 sm:flex-row sm:items-center sm:gap-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-controle bg-suave text-principal">
            <IconeChave className="h-5 w-5" />
          </span>
          <p className="leading-relaxed text-secundario">
            <strong className="font-semibold text-texto">E quem gere a horta?</strong> O Gestor da Horta é designado pela entidade responsável
            pela horta. Avalia as candidaturas, atribui os talhões, gere as ferramentas e trata das ocorrências.
          </p>
        </aside>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Funcionalidades: um cartão principal largo + quatro cartões
   ------------------------------------------------------------------ */

function Funcionalidades() {
  const [principal, ...outras] = FUNCIONALIDADES;
  return (
    <section id="funcionalidades" aria-labelledby="titulo-funcionalidades" className="scroll-mt-16 border-y border-contorno bg-superficie py-16 sm:py-20">
      <div className={CONTENTOR}>
        <TituloSeccao id="titulo-funcionalidades" titulo="Tudo o que a horta precisa, num só lugar" texto="Do planeamento das culturas à devolução das ferramentas." />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* O cartão principal: texto + uma pré-visualização do talhão */}
          <article className="grid gap-6 rounded-[20px] bg-suave p-6 sm:col-span-2 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">{principal.titulo}</h3>
              <p className="mt-2 leading-relaxed text-secundario">{principal.texto}</p>
            </div>
            <PreviaTalhao />
          </article>

          <CartaoFuncionalidade {...outras[0]} previa={<PreviaTarefa />} />
          {outras.slice(1).map((f) => (
            <CartaoFuncionalidade key={f.chave} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

// No telemóvel, os cartões só com ícone ficam deitados (ícone à esquerda), para a lista não ficar enorme
function CartaoFuncionalidade({ Icone, titulo, texto, previa }) {
  return (
    <article className={`flex rounded-[20px] border border-contorno bg-fundo p-5 sm:flex-col sm:p-6 ${previa ? 'flex-col' : 'gap-4 sm:gap-0'}`}>
      {previa ?? (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-cartao bg-superficie text-principal shadow-sm">
          <Icone className="h-5 w-5" />
        </span>
      )}
      <div className={previa ? 'mt-5' : 'sm:mt-5'}>
        <h3 className="text-lg font-semibold">{titulo}</h3>
        <p className="mt-1.5 leading-relaxed text-secundario">{texto}</p>
      </div>
    </article>
  );
}

// Uma imitação pequena da aplicação: o talhão com dois canteiros
function PreviaTalhao() {
  return (
    <div aria-hidden="true" className="rounded-cartao bg-superficie p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">Talhão A-03</span>
        <span className="rounded-full bg-suave px-2 py-0.5 text-apoio font-semibold text-principal">24 m²</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          { nome: 'Canteiro 1', cultura: 'Tomate', data: 'Plantado a 12 mar.' },
          { nome: 'Canteiro 2', cultura: 'Alface', data: 'Colheita prevista: maio' },
        ].map((c) => (
          <div key={c.nome} className="rounded-controle border border-contorno p-3">
            <span className="block text-apoio text-secundario">{c.nome}</span>
            <span className="mt-0.5 block font-semibold">{c.cultura}</span>
            <span className="block text-apoio text-secundario">{c.data}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-controle bg-fundo px-3 py-2 text-apoio text-secundario">
        <IconeBandeira className="h-3.5 w-3.5" />
        Histórico: 3 culturas · 12 tarefas
      </div>
    </div>
  );
}

function PreviaTarefa() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 rounded-cartao bg-superficie p-3 shadow-sm">
      <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-controle bg-principal text-sobre-principal">
        <span className="text-base font-semibold leading-none">23</span>
        <span className="text-[10px] uppercase leading-none">mai</span>
      </span>
      <span className="text-sm">
        <span className="block font-semibold">Rega do talhão</span>
        <span className="block text-secundario">Sáb · 09:00</span>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------
   Regras e o saldo de pontos
   ------------------------------------------------------------------ */

function Regras() {
  return (
    <section id="regras" aria-labelledby="titulo-regras" className="scroll-mt-16 py-16 sm:py-20">
      <div className={`${CONTENTOR} grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14`}>
        <div>
          <TituloSeccao id="titulo-regras" titulo="Regras para cuidar em conjunto" texto="Poucas regras, para que todos possam usar a horta e os recursos partilhados." />
          <ul className="mt-8 space-y-6">
            {REGRAS.map(({ Icone, titulo, texto }) => (
              <li key={titulo} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-controle bg-suave text-principal">
                  <Icone className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{titulo}</h3>
                  <p className="mt-1 leading-relaxed text-secundario">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* O saldo de pontos das reservas, como uma "tabela" fácil de ler */}
        <aside aria-labelledby="titulo-pontos" className="self-start rounded-[20px] border border-contorno bg-superficie p-6 sm:p-8">
          <h3 id="titulo-pontos" className="text-xl font-semibold tracking-tight">
            O saldo de pontos das reservas
          </h3>
          <p className="mt-1.5 text-secundario">Garante que as ferramentas voltam a tempo para a pessoa seguinte.</p>
          <dl className="mt-6 divide-y divide-contorno">
            {PONTOS.map((p) => (
              <div key={p.texto} className="flex items-center gap-4 py-3.5">
                <dt className={`w-14 shrink-0 text-2xl font-semibold tabular-nums ${p.tom === 'erro' ? 'text-erro' : 'text-principal'}`}>{p.valor}</dt>
                <dd className="leading-snug">{p.texto}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-controle bg-fundo px-4 py-3 text-sm text-secundario">
            Com o saldo a 0, as novas reservas ficam bloqueadas até o saldo ser reposto.
          </p>
        </aside>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Perguntas frequentes: <details> nativo (abre com teclado e leitor de ecrã, sem JavaScript)
   ------------------------------------------------------------------ */

function Perguntas() {
  return (
    <section id="perguntas" aria-labelledby="titulo-perguntas" className="scroll-mt-16 border-t border-contorno bg-superficie py-16 sm:py-20">
      <div className={`${CONTENTOR} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14`}>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <TituloSeccao id="titulo-perguntas" titulo="Perguntas frequentes" texto="Não encontrou a resposta? Depois de entrar, pode falar com o gestor da sua horta." />
        </div>
        <div className="divide-y divide-contorno border-y border-contorno">
          {PERGUNTAS.map((p, i) => (
            <details key={p.pergunta} open={i === 0} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                {p.pergunta}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-suave text-principal transition-transform group-open:rotate-45">
                  <IconeMais className="h-4 w-4" />
                </span>
              </summary>
              <p className="pb-5 pr-12 leading-relaxed text-secundario">{p.resposta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Chamada final: o segundo (e último) sítio com os botões
   ------------------------------------------------------------------ */

function ChamadaFinal() {
  return (
    <section aria-labelledby="titulo-final" className="px-4 pb-10 sm:px-6 sm:pb-12 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 rounded-[20px] bg-principal px-5 py-6 text-sobre-principal sm:px-8 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="titulo-final" className="text-2xl font-semibold tracking-tight">
            Pronto para pôr as mãos na terra?
          </h2>
          <p className="mt-1 opacity-90">Crie a sua conta e candidate-se à horta mais perto de si.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
          {/* min-h-11 (44 px): mais baixos, mas ainda fáceis de tocar no telemóvel */}
          <Link to="/registo" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-controle bg-superficie px-5 text-sm font-semibold text-principal hover:bg-suave">
            Criar conta
            <IconeSeta className="h-4 w-4" />
          </Link>
          <Link to="/login" className="inline-flex min-h-11 items-center justify-center rounded-controle border border-sobre-principal/50 px-5 text-sm font-semibold hover:bg-sobre-principal/10">
            Já tenho conta
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Rodapé
   ------------------------------------------------------------------ */

function Rodape() {
  return (
    <footer className="border-t border-contorno">
      <div className={`${CONTENTOR} flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between`}>
        <div className="max-w-xs">
          <span className="flex h-9 w-9 items-center justify-center rounded-cartao bg-suave text-principal">
              <IconeRebento />
            </span>
          <p className="mt-3 text-sm leading-relaxed text-secundario">Plataforma de gestão de hortas comunitárias.</p>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm sm:grid-cols-3">
          {LIGACOES.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="py-1 text-secundario hover:text-texto">
              {l.texto}
            </a>
          ))}
          <Link to="/login" className="py-1 font-semibold text-principal hover:underline">
            Entrar
          </Link>
        </nav>
      </div>
      <div className={`${CONTENTOR} border-t border-contorno py-5 text-apoio text-secundario`}>© 2026 Colheita Ativa · Projeto académico CTeSP TPSI</div>
    </footer>
  );
}

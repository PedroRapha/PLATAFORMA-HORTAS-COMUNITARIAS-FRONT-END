import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { Campo, classesInput, AlertaErro, AlertaSucesso } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import PassosCandidatura from '../components/candidaturas/PassosCandidatura.jsx';
import ModalRegras from '../components/candidaturas/ModalRegras.jsx';
import ResumoCandidatura from '../components/candidaturas/ResumoCandidatura.jsx';
import CartaoHorta from '../components/candidaturas/CartaoHorta.jsx';
import EstadoCandidatura from '../components/candidaturas/EstadoCandidatura.jsx';
import { NOMES_PAPEL, formatarData, referencia } from '../components/candidaturas/formatosCandidatura.js';
import {
  listarHortasDisponiveis,
  listarMinhasCandidaturas,
  obterRegulamento,
  obterAssinaturaComprovativo,
  enviarComprovativoCloudinary,
  submeterCandidatura,
} from '../services/candidatura.service.js';

const TIPOS_COMPROVATIVO = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_MB = 5;
const MOTIVACAO_MAXIMO = 2000;

export default function SubmeterCandidatura() {
  const { utilizador, terminarSessao } = useAuth();
  const [parametros] = useSearchParams();
  const titulo = useRef(null);
  const seletorFicheiro = useRef(null);

  // ---- Passo atual e resultado final ----
  const [passo, setPasso] = useState(1);
  const [submetida, setSubmetida] = useState(null); // a candidatura criada (passo 3)
  const [duplicada, setDuplicada] = useState(null); // { idCandidatura } se já existir uma Pendente

  // ---- Dados de apoio ----
  const [hortas, setHortas] = useState([]);
  const [minhas, setMinhas] = useState([]); // para avisar logo de uma candidatura repetida
  const [aCarregar, setACarregar] = useState(true);
  const [erroCarregar, setErroCarregar] = useState('');

  // ---- O formulário (a morada vem da conta: o passo 5 diz "confirma ou preenche") ----
  const [form, setForm] = useState({
    idHorta: parametros.get('horta') ?? '',
    papelPretendido: parametros.get('papel') === 'COLABORADOR' ? 'COLABORADOR' : 'UTILIZADOR_TALHAO',
    moradaLn1: utilizador?.moradaLn1 ?? '',
    moradaLn2: utilizador?.moradaLn2 ?? '',
    codPostal: utilizador?.codPostal ?? '',
    cartaMotivacao: '',
  });

  // ---- Comprovativo de morada (carregado logo para o Cloudinary) ----
  const [comprovativo, setComprovativo] = useState(null); // { url, nome }
  const [aEnviarComprovativo, setAEnviarComprovativo] = useState(false);

  // ---- Regras da horta escolhida (RF013) ----
  const [regulamento, setRegulamento] = useState(null);
  const [aCarregarRegras, setACarregarRegras] = useState(false);
  const [erroRegras, setErroRegras] = useState('');
  const [aceitaRegras, setAceitaRegras] = useState(false);
  const [modalRegras, setModalRegras] = useState(false);
  const [avisoRegras, setAvisoRegras] = useState(''); // regras atualizadas a meio

  // ---- Erros e envio ----
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aSubmeter, setASubmeter] = useState(false);

  const hortaEscolhida = hortas.find((h) => h.id === Number(form.idHorta)) ?? null;

  // Já existe uma candidatura Pendente para esta horta e este papel? (aviso antecipado do RF014;
  // a verificação que conta é a do servidor, ao submeter)
  const pendenteExistente = minhas.find(
    (c) =>
      c.estado === 'PENDENTE' &&
      c.horta.id === Number(form.idHorta) &&
      c.papelPretendido === form.papelPretendido,
  );


  // Hortas disponíveis + as minhas candidaturas, ao abrir a página
  useEffect(() => {
    let ativo = true;

    Promise.all([listarHortasDisponiveis(), listarMinhasCandidaturas()])
      .then(([respHortas, respMinhas]) => {
        if (!ativo) return;
        if (respHortas.status === 401 || respMinhas.status === 401) return terminarSessao();
        if (!respHortas.ok) {
          setErroCarregar(respHortas.corpo.mensagem ?? 'Não foi possível carregar as hortas.');
          return;
        }
        setHortas(respHortas.corpo.dados.hortas);
        if (respMinhas.ok) setMinhas(respMinhas.corpo.dados.candidaturas);
      })
      .catch(() => ativo && setErroCarregar('Não foi possível ligar ao servidor. Verifique a sua ligação.'))
      .finally(() => ativo && setACarregar(false));

    return () => {
      ativo = false;
    };
  }, [terminarSessao]);

  // As regras da horta escolhida (sempre que a horta muda)
  useEffect(() => {
    // Mudou de horta: a aceitação anterior não vale para a nova
    setRegulamento(null);
    setAceitaRegras(false);
    setErroRegras('');
    if (!form.idHorta) return;

    let ativo = true;
    setACarregarRegras(true);

    obterRegulamento(form.idHorta)
      .then(({ ok, status, corpo }) => {
        if (!ativo) return;
        if (status === 401) return terminarSessao();
        if (ok) setRegulamento(corpo.dados.regulamento);
        else setErroRegras(corpo.mensagem ?? 'Não foi possível obter as regras desta horta.');
      })
      .catch(() => ativo && setErroRegras('Não foi possível ligar ao servidor.'))
      .finally(() => ativo && setACarregarRegras(false));

    return () => {
      ativo = false;
    };
  }, [form.idHorta, terminarSessao]);

  // Ao mudar de passo: volta ao topo e põe o foco no título (os leitores de ecrã anunciam-no)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    titulo.current?.focus();
  }, [passo, duplicada]);


  const alterar = (e) => {
    const { name, value } = e.target;
    setForm((anterior) => ({ ...anterior, [name]: value }));
    if (erros[name]) setErros((anteriores) => ({ ...anteriores, [name]: undefined }));
  };

  const aoEscolherComprovativo = async (e) => {
    const ficheiro = e.target.files?.[0];
    e.target.value = ''; // permite escolher o mesmo ficheiro outra vez
    if (!ficheiro) return;

    setErros((anteriores) => ({ ...anteriores, comprovativoMorada: undefined }));

    if (!TIPOS_COMPROVATIVO.includes(ficheiro.type)) {
      setErros((a) => ({ ...a, comprovativoMorada: ['Escolha um PDF ou uma imagem (JPG, PNG ou WebP).'] }));
      return;
    }
    if (ficheiro.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      setErros((a) => ({ ...a, comprovativoMorada: [`O ficheiro tem de ter no máximo ${TAMANHO_MAXIMO_MB} MB.`] }));
      return;
    }

    setAEnviarComprovativo(true);
    try {
      // 1. Assinatura do nosso back-end  2. Envio direto para o Cloudinary
      const assinatura = await obterAssinaturaComprovativo();
      if (assinatura.status === 401) return terminarSessao();
      if (!assinatura.ok) throw new Error();

      const envio = await enviarComprovativoCloudinary(ficheiro, assinatura.corpo.dados.assinatura);
      if (!envio.ok) {
        console.error('Cloudinary:', envio.corpo.error?.message);
        throw new Error();
      }

      setComprovativo({
        url: envio.corpo.secure_url,
        nome: `${envio.corpo.original_filename}.${envio.corpo.format}`,
      });
    } catch {
      setErros((a) => ({ ...a, comprovativoMorada: ['Não foi possível carregar o documento. Tente novamente.'] }));
    } finally {
      setAEnviarComprovativo(false);
    }
  };

  const aceitarNoModal = () => {
    setAceitaRegras(true);
    setErros((a) => ({ ...a, aceitaRegras: undefined }));
    setModalRegras(false);
  };

  // Verificações rápidas antes de rever (o servidor volta a verificar tudo ao submeter)
  const validarPasso1 = () => {
    const novos = {};
    if (!form.idHorta) novos.idHorta = ['Escolha a horta.'];
    if (form.moradaLn1.trim().length < 3) novos.moradaLn1 = ['Indique a morada.'];
    if (!/^\d{4}-\d{3}$/.test(form.codPostal.trim())) novos.codPostal = ['O código postal deve ter o formato 0000-000.'];
    if (!comprovativo) novos.comprovativoMorada = ['Anexe o comprovativo de morada.'];
    if (form.cartaMotivacao.trim().length < 10) novos.cartaMotivacao = ['Descreva a sua motivação em pelo menos 10 caracteres.'];
    if (!aceitaRegras) novos.aceitaRegras = ['Tem de aceitar as regras da horta para continuar.']; // fluxo 7.a
    return novos;
  };

  const irParaRever = (e) => {
    e.preventDefault();
    setErroGeral('');

    const novos = validarPasso1();
    setErros(novos);
    if (Object.keys(novos).length > 0) {
      setErroGeral('Há campos por preencher ou a corrigir. Reveja os campos assinalados.');
      return;
    }
    setPasso(2);
  };

  const confirmar = async () => {
    setErroGeral('');
    setASubmeter(true);

    try {
      const { ok, status, corpo } = await submeterCandidatura({
        idHorta: Number(form.idHorta),
        papelPretendido: form.papelPretendido,
        moradaLn1: form.moradaLn1,
        moradaLn2: form.moradaLn2,
        codPostal: form.codPostal,
        comprovativoMorada: comprovativo.url,
        cartaMotivacao: form.cartaMotivacao,
        idRegulamento: regulamento.id, // a versão que o utilizador leu e aceitou
        aceitaRegras: true,
      });

      if (ok) {
        setSubmetida(corpo.dados.candidatura);
        setPasso(3);
        return;
      }
      if (status === 401) return terminarSessao();

      // 400: dados inválidos → volta ao passo 1 com os erros por campo (fluxo 8.a)
      if (status === 400) {
        setErros(corpo.erros ?? {});
        setErroGeral('Há dados a corrigir. Reveja os campos assinalados.');
        setPasso(1);
        return;
      }

      // Fluxo 8.b: já existe uma Pendente para esta horta e papel
      if (corpo.codigo === 'JA_PENDENTE') {
        setDuplicada({ idCandidatura: corpo.dados.idCandidatura });
        return;
      }

      // RF013: as regras mudaram → mostra as novas e pede para as aceitar outra vez
      if (corpo.codigo === 'REGULAMENTO_DESATUALIZADO') {
        setRegulamento(corpo.dados.regulamento);
        setAceitaRegras(false);
        setAvisoRegras(corpo.mensagem);
        setPasso(1);
        return;
      }

      // Outros (conta inativa, já participa, é o Gestor, sem regras...)
      setErroGeral(corpo.mensagem ?? 'Não foi possível submeter a candidatura. Tente novamente.');
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.');
    } finally {
      setASubmeter(false);
    }
  };

  // ---- Caso especial: candidatura duplicada ----
  if (duplicada) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <h1 ref={titulo} tabIndex={-1} className="titulo-pagina outline-none sm:text-3xl">
          Já existe uma candidatura pendente
        </h1>
        <p className="mt-2 text-sm text-secundario sm:text-base">
          Não é possível submeter outra candidatura para esta horta e este papel.
        </p>

        <AlertaErro>
          Já tem a candidatura {referencia(duplicada.idCandidatura)} pendente na {hortaEscolhida?.nome} como{' '}
          {NOMES_PAPEL[form.papelPretendido]}. Só pode existir uma candidatura pendente para a mesma horta e papel.
          Nenhuma candidatura nova foi criada.
        </AlertaErro>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to={`/candidaturas/${duplicada.idCandidatura}`} className="botao-principal">
            Consultar candidatura existente
          </Link>
          <Link to="/candidaturas" className="botao-secundario">
            Minhas candidaturas
          </Link>
        </div>
      </AppLayout>
    );
  }

  // ---- Passo 3: confirmação ----
  if (passo === 3 && submetida) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <h1 ref={titulo} tabIndex={-1} className="titulo-pagina outline-none sm:text-3xl">
          Candidatura submetida
        </h1>
        <p className="mt-2 text-sm text-secundario sm:text-base">A sua candidatura foi recebida.</p>

        <PassosCandidatura atual={3} />

        <AlertaSucesso>
          <strong>{referencia(submetida.id)} submetida com sucesso.</strong> Submetida em{' '}
          {formatarData(submetida.submetidoEm)} à {submetida.horta.nome} como {NOMES_PAPEL[submetida.papelPretendido]}.
        </AlertaSucesso>

        <section className="cartao mt-6" aria-labelledby="titulo-seguir">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="titulo-seguir" className="titulo-seccao">
              O que acontece a seguir
            </h2>
            <EstadoCandidatura estado={submetida.estado} />
          </div>
          <p className="mt-4 text-sm">
            O Gestor da horta vai analisar os seus dados e o comprovativo de morada. Pode acompanhar a decisão em
            «Minhas candidaturas».
          </p>
          <p className="mt-3 text-apoio text-secundario">
            A submissão não atribui um talhão nem ativa a participação na horta: isso só acontece depois da
            aprovação.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to={`/candidaturas/${submetida.id}`} className="botao-principal">
              Consultar candidatura
            </Link>
            <Link to="/candidaturas" className="botao-secundario">
              Minhas candidaturas
            </Link>
          </div>
        </section>
      </AppLayout>
    );
  }

  // ---- Passo 2: rever ----
  if (passo === 2) {
    return (
      <AppLayout caminhoAtual="Candidaturas">
        <h1 ref={titulo} tabIndex={-1} className="titulo-pagina outline-none sm:text-3xl">
          Rever candidatura
        </h1>
        <p className="mt-2 text-sm text-secundario sm:text-base">
          Confirme os dados antes de submeter. Pode voltar atrás para corrigir.
        </p>

        <PassosCandidatura atual={2} />
        <AlertaErro>{erroGeral}</AlertaErro>

        {/* Duas colunas a partir de "lg": os dados à esquerda, a horta à direita */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ResumoCandidatura
              previsto
              dados={{
                nomeHorta: hortaEscolhida?.nome,
                papelPretendido: form.papelPretendido,
                nomeCompleto: utilizador?.nomeCompleto,
                email: utilizador?.email,
                moradaLn1: form.moradaLn1,
                moradaLn2: form.moradaLn2,
                codPostal: form.codPostal,
                comprovativoMorada: comprovativo.url,
                nomeComprovativo: comprovativo.nome,
                cartaMotivacao: form.cartaMotivacao,
                versaoRegras: regulamento.versao,
                regrasPublicadasEm: regulamento.publicadoEm,
              }}
            />
          </div>

          <aside className="space-y-6">
            <CartaoHorta
              horta={hortaEscolhida}
              nota="A candidatura é à horta e ao papel pretendido, e não a um talhão específico."
            />

            <section className="cartao" aria-labelledby="titulo-antes">
              <h2 id="titulo-antes" className="titulo-seccao">
                Antes de confirmar
              </h2>
              <p className="mt-3 text-sm">
                A candidatura ainda não foi submetida. Depois de confirmar, recebe uma referência e fica no estado
                Pendente até ser avaliada.
              </p>
              <p className="mt-3 text-apoio text-secundario">
                A candidatura não atribui um talhão nem ativa a participação na horta.
              </p>
            </section>
          </aside>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => setPasso(1)} disabled={aSubmeter} className="botao-secundario order-2 sm:order-1">
            Corrigir
          </button>
          <button type="button" onClick={confirmar} disabled={aSubmeter} className="botao-principal order-1 sm:order-2">
            {aSubmeter ? 'A submeter…' : 'Confirmar submissão'}
          </button>
        </div>
      </AppLayout>
    );
  }

  // ---- Passo 1: preencher ----
  const papeis = [
    { valor: 'UTILIZADOR_TALHAO', titulo: 'Utilizador de Talhão', texto: 'Cultivar um talhão atribuído pelo Gestor.' },
    { valor: 'COLABORADOR', titulo: 'Colaborador', texto: 'Ajudar nas tarefas da horta, sem talhão próprio.' },
  ];

  return (
    <AppLayout caminhoAtual="Candidaturas">
      <h1 ref={titulo} tabIndex={-1} className="titulo-pagina outline-none sm:text-3xl">
        Submeter candidatura
      </h1>
      <p className="mt-2 text-sm text-secundario sm:text-base">
        Indique a horta e o papel pretendido. Os campos assinalados com * são obrigatórios.
      </p>

      <PassosCandidatura atual={1} />

      {aCarregar ? (
        <p className="mt-6 text-sm text-secundario">A carregar…</p>
      ) : erroCarregar ? (
        <AlertaErro>{erroCarregar}</AlertaErro>
      ) : (
        <form onSubmit={irParaRever} noValidate className="mt-6 space-y-6">
          <AlertaErro>{erroGeral}</AlertaErro>

          {/* ============ Horta e papel ============ */}
          <fieldset className="cartao">
            <legend className="sr-only">Horta e papel pretendido</legend>
            <h2 className="titulo-seccao">Horta e papel pretendido</h2>

            <div className="mt-5 max-w-xl">
              <Campo id="idHorta" label="Horta *" erro={erros.idHorta}>
                <select id="idHorta" name="idHorta" value={form.idHorta} onChange={alterar} className={classesInput(erros.idHorta)}>
                  <option value="">Escolha uma horta</option>
                  {hortas.map((h) => (
                    // Hortas sem regras publicadas aparecem, mas não se podem escolher
                    <option key={h.id} value={h.id} disabled={!h.aceitaCandidaturas}>
                      {h.nome}
                      {h.codigoPostal?.concelho ? ` · ${h.codigoPostal.concelho}` : ''}
                      {!h.aceitaCandidaturas ? ' (ainda não aceita candidaturas)' : ''}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            {/* Os dois papéis, como cartões que se escolhem (radio) */}
            <div className="mt-5" role="radiogroup" aria-labelledby="rotulo-papel">
              <p id="rotulo-papel" className="mb-1.5 text-sm">
                Papel *
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {papeis.map((p) => {
                  const escolhido = form.papelPretendido === p.valor;
                  return (
                    <label
                      key={p.valor}
                      className={`flex cursor-pointer gap-3 rounded-cartao border p-4 transition-colors ${
                        escolhido ? 'border-principal bg-suave' : 'border-contorno bg-superficie hover:bg-fundo'
                      }`}
                    >
                      <input
                        type="radio"
                        name="papelPretendido"
                        value={p.valor}
                        checked={escolhido}
                        onChange={alterar}
                        className="mt-1 h-4 w-4 shrink-0 accent-principal"
                      />
                      <span>
                        <span className="block text-sm font-semibold">{p.titulo}</span>
                        <span className="mt-1 block text-apoio text-secundario">{p.texto}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-2 text-apoio text-secundario">
                A candidatura é à horta e ao papel. Não é possível escolher um talhão.
              </p>
            </div>

            {/* Aviso antecipado do RF014 */}
            {pendenteExistente && (
              <div className="mt-5 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm" role="status">
                Já tem a candidatura{' '}
                <Link to={`/candidaturas/${pendenteExistente.id}`} className="font-semibold text-principal underline">
                  {referencia(pendenteExistente.id)}
                </Link>{' '}
                pendente para esta horta e este papel. Escolha outra horta ou outro papel.
              </div>
            )}
          </fieldset>

          {/* ============ Dados pessoais e morada ============ */}
          <fieldset className="cartao">
            <legend className="sr-only">Dados pessoais e morada</legend>
            <h2 className="titulo-seccao">Dados pessoais e morada</h2>
            <p className="mt-1 text-sm text-secundario">
              Preenchidos a partir da sua conta. Se a morada for diferente, pode alterá-la aqui.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo id="nome" label="Nome completo">
                <input id="nome" value={utilizador?.nomeCompleto ?? ''} disabled className={`${classesInput()} bg-desativado text-texto-desativado`} />
              </Campo>
              <Campo id="email" label="Email">
                <input id="email" value={utilizador?.email ?? ''} disabled className={`${classesInput()} bg-desativado text-texto-desativado`} />
              </Campo>
              <div className="sm:col-span-2">
                <Campo id="moradaLn1" label="Morada *" erro={erros.moradaLn1}>
                  <input id="moradaLn1" name="moradaLn1" value={form.moradaLn1} onChange={alterar} autoComplete="address-line1" placeholder="Rua, número" className={classesInput(erros.moradaLn1)} />
                </Campo>
              </div>
              <Campo id="moradaLn2" label="Morada (linha 2)" erro={erros.moradaLn2}>
                <input id="moradaLn2" name="moradaLn2" value={form.moradaLn2} onChange={alterar} autoComplete="address-line2" placeholder="Andar, porta (opcional)" className={classesInput(erros.moradaLn2)} />
              </Campo>
              <Campo id="codPostal" label="Código postal *" erro={erros.codPostal}>
                <input id="codPostal" name="codPostal" value={form.codPostal} onChange={alterar} inputMode="numeric" maxLength={8} autoComplete="postal-code" placeholder="1000-001" className={classesInput(erros.codPostal)} />
              </Campo>
            </div>
          </fieldset>

          {/* ============ Documentação e motivação ============ */}
          <fieldset className="cartao">
            <legend className="sr-only">Documentação e motivação</legend>
            <h2 className="titulo-seccao">Documentação e motivação</h2>

            <div className="mt-5">
              <p className="mb-1.5 text-sm" id="rotulo-comprovativo">
                Comprovativo de morada *
              </p>

              {comprovativo ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <span className="flex min-w-0 flex-1 items-center gap-2 rounded-controle bg-fundo px-3 py-2.5 text-sm">
                    <span className="truncate">{comprovativo.nome}</span>
                    <span className="shrink-0 text-apoio text-secundario">· carregado</span>
                  </span>
                  <a href={comprovativo.url} target="_blank" rel="noopener noreferrer" className="botao-secundario shrink-0">
                    Consultar
                  </a>
                  <button type="button" onClick={() => seletorFicheiro.current?.click()} disabled={aEnviarComprovativo} className="botao-secundario shrink-0">
                    {aEnviarComprovativo ? 'A carregar…' : 'Substituir'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => seletorFicheiro.current?.click()}
                  disabled={aEnviarComprovativo}
                  aria-describedby="ajuda-comprovativo"
                  className="botao-secundario"
                >
                  {aEnviarComprovativo ? 'A carregar…' : 'Carregar comprovativo'}
                </button>
              )}

              <p id="ajuda-comprovativo" className="mt-1.5 text-apoio text-secundario">
                PDF ou imagem, até {TAMANHO_MAXIMO_MB} MB (por exemplo, uma fatura recente da água ou da luz).
              </p>
              {erros.comprovativoMorada?.[0] && (
                <p className="mt-1.5 text-apoio text-erro">{erros.comprovativoMorada[0]}</p>
              )}

              <input
                ref={seletorFicheiro}
                type="file"
                accept={TIPOS_COMPROVATIVO.join(',')}
                onChange={aoEscolherComprovativo}
                className="hidden"
                aria-hidden="true"
                tabIndex={-1}
              />
            </div>

            <div className="mt-5">
              <Campo id="cartaMotivacao" label="Motivação *" erro={erros.cartaMotivacao}>
                <textarea
                  id="cartaMotivacao"
                  name="cartaMotivacao"
                  rows={4}
                  maxLength={MOTIVACAO_MAXIMO}
                  value={form.cartaMotivacao}
                  onChange={alterar}
                  placeholder="Porque quer participar nesta horta?"
                  className={`${classesInput(erros.cartaMotivacao)} resize-y`}
                />
              </Campo>
              <p className="mt-1 text-right text-apoio text-secundario">
                {form.cartaMotivacao.length}/{MOTIVACAO_MAXIMO}
              </p>
            </div>
          </fieldset>

          {/* ============ Regras de participação (RF013) ============ */}
          <fieldset className="cartao">
            <legend className="sr-only">Regras de participação</legend>
            <h2 className="titulo-seccao">Regras de participação</h2>

            {avisoRegras && (
              <div className="mt-4 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4 text-sm" role="alert">
                {avisoRegras}
              </div>
            )}

            {!form.idHorta ? (
              <p className="mt-3 text-sm text-secundario">Escolha uma horta para ver as suas regras.</p>
            ) : aCarregarRegras ? (
              <p className="mt-3 text-sm text-secundario">A carregar as regras…</p>
            ) : erroRegras ? (
              <AlertaErro>{erroRegras}</AlertaErro>
            ) : regulamento ? (
              <>
                <p className="mt-3 text-apoio text-secundario">Documento aplicável</p>
                <p className="text-sm">
                  Regras de participação versão {regulamento.versao}, de {formatarData(regulamento.publicadoEm)}
                </p>

                <button type="button" onClick={() => setModalRegras(true)} className="botao-secundario mt-4">
                  Consultar regras
                </button>

                <label className="mt-5 flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={aceitaRegras}
                    onChange={(e) => {
                      setAceitaRegras(e.target.checked);
                      setErros((a) => ({ ...a, aceitaRegras: undefined }));
                      setAvisoRegras('');
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-principal"
                    aria-invalid={!!erros.aceitaRegras}
                  />
                  <span>
                    Li e aceito as Regras de participação versão {regulamento.versao}, de{' '}
                    {formatarData(regulamento.publicadoEm)}. *
                  </span>
                </label>
                {erros.aceitaRegras?.[0] && <p className="mt-1.5 text-apoio text-erro">{erros.aceitaRegras[0]}</p>}
              </>
            ) : null}
          </fieldset>

          {/* Botões: em coluna no telemóvel (o principal primeiro), em linha a partir de "sm" */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/candidaturas" className="botao-secundario order-2 sm:order-1">
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={aEnviarComprovativo || Boolean(pendenteExistente)}
              className="botao-principal order-1 sm:order-2"
            >
              Rever candidatura
            </button>
          </div>
          <p className="text-apoio text-secundario">A candidatura só é submetida depois de rever e confirmar os dados.</p>
        </form>
      )}

      <ModalRegras
        aberto={modalRegras}
        regulamento={regulamento}
        nomeHorta={hortaEscolhida?.nome}
        aoFechar={() => setModalRegras(false)}
        aoAceitar={aceitarNoModal}
      />
    </AppLayout>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../components/layouts/AppLayout.jsx';
import { AlertaErro } from '../components/gerais/CamposFormulario.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { obterHorta } from '../services/horta.service.js';
import { consultarDisponibilidade, criarReserva } from '../services/reservas.service.js';
import PassosReserva from '../components/reservas/PassosReserva.jsx';
import PassoPeriodo from '../components/reservas/PassoPeriodo.jsx';
import PassoSelecionar from '../components/reservas/PassoSelecionar.jsx';
import PassoRever from '../components/reservas/PassoRever.jsx';
import ReservaConcluida from '../components/reservas/ReservaConcluida.jsx';
import { IconeHorta, IconeReserva } from '../components/reservas/IconesReservas.jsx';
import { paraISO, formatarPeriodo, formatarDataHora, duracaoTexto } from '../components/reservas/formatosReserva.js';

const PERIODO_VAZIO = { dataInicio: '', horaInicio: '', dataFim: '', horaFim: '' };

// Os erros da API vêm como { campo: ["mensagem"] } → { campo: "mensagem" }
const primeiros = (erros = {}) => Object.fromEntries(Object.entries(erros).map(([c, l]) => [c, l?.[0]]));

export default function NovaReserva() {
  const { idHorta } = useParams();
  const { terminarSessao } = useAuth();

  const [passo, setPasso] = useState(0);
  const [nomeHorta, setNomeHorta] = useState('');
  const [periodo, setPeriodo] = useState(PERIODO_VAZIO);
  const [recursos, setRecursos] = useState([]); // com a disponibilidade do período
  const [selecao, setSelecao] = useState({}); // { idRecurso: quantidade }
  const [falhas, setFalhas] = useState([]); // UC.05 8.a
  const [errosPeriodo, setErrosPeriodo] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [erroRever, setErroRever] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [reservaFeita, setReservaFeita] = useState(null);

  useEffect(() => {
    let ativo = true;
    obterHorta(idHorta)
      .then(({ ok, corpo }) => ativo && ok && setNomeHorta(corpo.dados.horta.nome))
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [idHorta]);

  // Ao mudar de passo, volta ao topo (no telemóvel o passo novo começaria a meio do ecrã)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [passo]);

  const inicioISO = () => paraISO(periodo.dataInicio, periodo.horaInicio);
  const fimISO = () => paraISO(periodo.dataFim, periodo.horaFim);

  // Tira da seleção o que deixou de caber (ex.: depois de mudar o período)
  const ajustarSelecao = (lista) =>
    setSelecao((atual) => {
      const nova = {};
      for (const [id, q] of Object.entries(atual)) {
        const r = lista.find((x) => String(x.id) === id);
        if (r && r.disponivel > 0) nova[id] = Math.min(q, r.disponivel);
      }
      return nova;
    });

  /* ---------- Passo 1 → 2: pedir a disponibilidade do período ---------- */

  const verDisponibilidade = async () => {
    setErroGeral('');
    setErrosPeriodo({});
    try {
      const { ok, status, corpo } = await consultarDisponibilidade(idHorta, inicioISO(), fimISO());
      if (status === 401) return terminarSessao();
      if (!ok) {
        if (corpo.erros) return setErrosPeriodo(primeiros(corpo.erros));
        return setErroGeral(status === 403 ? 'Não tem permissão para reservar recursos nesta horta.' : corpo.mensagem ?? 'Não foi possível consultar a disponibilidade.');
      }
      setRecursos(corpo.dados.recursos);
      ajustarSelecao(corpo.dados.recursos);
      setFalhas([]);
      setPasso(1);
    } catch {
      setErroGeral('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    }
  };

  /* ---------- Passo 3 → 4: gravar ---------- */

  const confirmar = async () => {
    setAEnviar(true);
    setErroRever('');
    try {
      const itens = Object.entries(selecao).map(([idRecurso, quantidade]) => ({ idRecurso: Number(idRecurso), quantidade }));
      const { ok, status, corpo } = await criarReserva(idHorta, { inicio: inicioISO(), fim: fimISO(), itens });

      if (status === 401) return terminarSessao();
      if (ok) {
        setReservaFeita(corpo.dados.reserva);
        setPasso(3);
        return;
      }

      // UC.05 8.a: alguém ficou com unidades entretanto → atualiza os números e volta à seleção
      if (corpo.codigo === 'SEM_QUANTIDADE') {
        const lista = recursos.map((r) => {
          const falha = corpo.dados.falhas.find((f) => f.idRecurso === r.id);
          return falha ? { ...r, disponivel: falha.disponivel } : r;
        });
        setRecursos(lista);
        ajustarSelecao(lista);
        setFalhas(corpo.dados.falhas);
        setPasso(1);
        return;
      }

      // O período deixou de ser válido (ex.: ficou no passado enquanto revia)
      if (corpo.erros?.inicio || corpo.erros?.fim) {
        setErrosPeriodo(primeiros(corpo.erros));
        setPasso(0);
        return;
      }

      setErroRever(corpo.mensagem ?? 'Não foi possível registar a reserva.');
    } catch {
      setErroRever('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setAEnviar(false);
    }
  };

  const recomecar = () => {
    setPeriodo(PERIODO_VAZIO);
    setSelecao({});
    setRecursos([]);
    setFalhas([]);
    setReservaFeita(null);
    setPasso(0);
  };

  // Os itens escolhidos, com os dados de cada recurso (para o resumo)
  const itensEscolhidos = Object.entries(selecao)
    .map(([id, quantidade]) => ({ recurso: recursos.find((r) => String(r.id) === id), quantidade }))
    .filter((i) => i.recurso);

  const temPeriodo = periodo.dataInicio && periodo.horaInicio && periodo.dataFim && periodo.horaFim;

  return (
    <AppLayout caminhoAtual="Recursos e Ferramentas / Nova reserva">
      
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-apoio font-semibold uppercase tracking-wider text-principal">Nova reserva</p>
          <h1 className="titulo-pagina mt-1">Recursos e Ferramentas</h1>
          <p className="mt-1 text-sm text-secundario">Indique o período para consultar os recursos que pode reservar.</p>
        </div>
        <Link to="/reservas" className="botao-secundario inline-flex shrink-0 items-center gap-2">
          <IconeReserva className="h-4 w-4" />
          Minhas reservas
        </Link>
      </header>

      <div className="mt-6">
        <PassosReserva atual={passo} aoIrPara={setPasso} bloqueado={passo === 3 || aEnviar} />
      </div>

      {/* A horta (a reserva é sempre de uma só horta) */}
      {passo < 3 && (
        <div className="mt-6 flex items-center gap-3 rounded-cartao border border-contorno bg-superficie px-4 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-controle bg-suave text-principal">
            <IconeHorta />
          </span>
          <div>
            <p className="font-semibold">{nomeHorta || 'Horta'}</p>
            <p className="text-apoio text-secundario">Apenas recursos desta horta</p>
          </div>
        </div>
      )}

      {erroGeral && (
        <div className="mt-4">
          <AlertaErro>{erroGeral}</AlertaErro>
        </div>
      )}

      {/* ---------- O passo atual ---------- */}
      <div className="mt-6">
        {passo === 0 && <PassoPeriodo periodo={periodo} aoMudar={setPeriodo} aoContinuar={verDisponibilidade} errosApi={errosPeriodo} />}

        {passo === 1 && temPeriodo && (
          <PassoSelecionar
            recursos={recursos}
            selecao={selecao}
            aoMudarSelecao={(nova) => {
              setSelecao(nova);
              setFalhas([]);
            }}
            textoPeriodo={formatarPeriodo(inicioISO(), fimISO())}
            aoAlterarPeriodo={() => setPasso(0)}
            aoContinuar={() => {
              setErroRever('');
              setPasso(2);
            }}
            falhas={falhas}
          />
        )}

        {passo === 2 && temPeriodo && (
          <PassoRever
            nomeHorta={nomeHorta || 'Horta'}
            textoInicio={formatarDataHora(inicioISO())}
            textoFim={formatarDataHora(fimISO())}
            textoDuracao={duracaoTexto(inicioISO(), fimISO())}
            itens={itensEscolhidos}
            aoVoltar={() => setPasso(1)}
            aoConfirmar={confirmar}
            aEnviar={aEnviar}
            erro={erroRever}
          />
        )}

        {passo === 3 && reservaFeita && <ReservaConcluida reserva={reservaFeita} aoNovaReserva={recomecar} />}
      </div>
    </AppLayout>
  );
}

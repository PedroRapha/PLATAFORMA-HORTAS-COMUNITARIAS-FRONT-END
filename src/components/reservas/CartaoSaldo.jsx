// src/components/reservas/CartaoSaldo.jsx
// O saldo de pontos de quem reserva (RF069 a RF073), no topo das "Minhas reservas".
// pontos: { saldo, previsaoReposicao, temAtrasos? } (vem de GET /reservas/minhas)
import { IconePontos } from './IconesReservas.jsx';
import { PONTOS, formatarDiaMes } from './formatosReserva.js';

export default function CartaoSaldo({ pontos }) {
  if (!pontos) return null;
  const { saldo, previsaoReposicao, temAtrasos } = pontos;
  const percentagem = Math.round((saldo / PONTOS.MAXIMO) * 100);

  // A cor e a frase dependem do saldo
  const tom = saldo === 0 ? 'erro' : saldo < 50 ? 'aviso' : 'sucesso';
  const CORES = {
    erro: { barra: 'bg-erro', texto: 'text-erro' },
    aviso: { barra: 'bg-aviso', texto: 'text-aviso' },
    sucesso: { barra: 'bg-sucesso', texto: 'text-sucesso' },
  };

  let estado;
  if (saldo >= PONTOS.MAXIMO) estado = 'Saldo completo.';
  else if (temAtrasos) estado = 'Tem recursos em atraso: a reposição só começa a contar depois de os devolver.';
  else if (previsaoReposicao) estado = `Volta a ${PONTOS.MAXIMO} a ${formatarDiaMes(previsaoReposicao)}, se não houver novas infrações.`;

  return (
    <section aria-labelledby="titulo-saldo" className="cartao flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3 sm:w-64 sm:shrink-0">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fundo ${CORES[tom].texto}`}>
          <IconePontos className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="titulo-saldo" className="text-apoio font-semibold text-secundario">
            Saldo de pontos
          </h2>
          <p className="text-2xl font-semibold tabular-nums leading-tight">
            {saldo}
            <span className="text-sm font-normal text-secundario"> / {PONTOS.MAXIMO}</span>
          </p>
          {/* A barra, só para a vista (o número já diz tudo ao leitor de ecrã) */}
          <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-contorno">
            <span className={`block h-full rounded-full ${CORES[tom].barra}`} style={{ width: `${percentagem}%` }} />
          </span>
        </div>
      </div>

      <div className="text-sm sm:border-l sm:border-contorno sm:pl-5">
        {saldo === 0 && <p className="font-semibold text-erro">Não pode fazer novas reservas até o saldo ser reposto.</p>}
        {estado && <p className={saldo === 0 ? 'mt-0.5 text-secundario' : 'text-texto'}>{estado}</p>}
        <p className="mt-1 text-apoio text-secundario">
          Devolver com atraso: −1 ponto por minuto · Não levantar: −{PONTOS.NAO_LEVANTADA} pontos · {PONTOS.DIAS_REPOSICAO} dias sem
          infrações: volta a {PONTOS.MAXIMO}.
        </p>
      </div>
    </section>
  );
}

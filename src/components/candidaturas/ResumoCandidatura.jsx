// src/components/candidaturas/ResumoCandidatura.jsx
// Os dois cartões com os dados de uma candidatura:
//   - "Horta e papel" / "Identificação da candidatura";
//   - "Dados submetidos" (candidato, morada, comprovativo, motivação, regras aceites).
// Usado no passo "Rever" (antes de submeter) e no detalhe (depois de submeter),
// para que o candidato veja exatamente os mesmos dados nos dois sítios.
import { NOMES_PAPEL, formatarData, moradaCompleta, referencia, tipoDocumento } from './formatosCandidatura.js';
import { IconePrancheta } from '../gerais/Icones.jsx';

function Dado({ rotulo, children, largo = false }) {
  return (
    <div className={largo ? 'sm:col-span-2' : undefined}>
      <dt className="text-apoio text-secundario">{rotulo}</dt>
      <dd className="mt-1 text-sm break-words">{children}</dd>
    </div>
  );
}


export default function ResumoCandidatura({ dados, previsto = false }) {
  return (
    <>
      {/* ---------- Identificação ---------- */}
      <section className="cartao" aria-labelledby="titulo-identificacao">
        <h2 id="titulo-identificacao" className="titulo-seccao">
          {dados.id ? 'Identificação da candidatura' : 'Horta e papel'}
        </h2>
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {dados.id && <Dado rotulo="Candidatura">{referencia(dados.id)}</Dado>}
          <Dado rotulo="Horta">{dados.nomeHorta}</Dado>
          <Dado rotulo="Papel pretendido">{NOMES_PAPEL[dados.papelPretendido]}</Dado>
          <Dado rotulo={previsto ? 'Data de submissão prevista' : 'Submetida em'}>
            {formatarData(dados.submetidoEm ?? new Date().toISOString())}
          </Dado>
        </dl>
      </section>

      {/* ---------- Dados submetidos ---------- */}
      <section className="cartao mt-6" aria-labelledby="titulo-dados-submetidos">
        <h2 id="titulo-dados-submetidos" className="titulo-seccao">
          {previsto ? 'Dados a submeter' : 'Dados submetidos'}
        </h2>
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          <Dado rotulo="Nome completo">{dados.nomeCompleto}</Dado>
          <Dado rotulo="Email">{dados.email}</Dado>
          <Dado rotulo="Morada" largo>
            {moradaCompleta(dados)}
          </Dado>

          <Dado rotulo="Comprovativo de morada" largo>
            <span className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center">
              <span className="flex min-w-0 items-center gap-2 rounded-controle bg-fundo px-3 py-2.5">
                <IconePrancheta className="shrink-0 text-principal" />
                <span className="truncate">
                  {dados.nomeComprovativo ?? `Comprovativo de morada (${tipoDocumento(dados.comprovativoMorada)})`}
                </span>
              </span>
              {/* Abre noutro separador; rel="noopener" impede que a página aberta controle esta */}
              <a
                href={dados.comprovativoMorada}
                target="_blank"
                rel="noopener noreferrer"
                className="botao-secundario shrink-0"
              >
                Consultar documento
              </a>
            </span>
          </Dado>

          <Dado rotulo="Motivação" largo>
            {/* whitespace-pre-line: mantém os parágrafos que o candidato escreveu */}
            <span className="whitespace-pre-line">{dados.cartaMotivacao}</span>
          </Dado>

          <Dado rotulo="Regras aceites">
            Regras de participação versão {dados.versaoRegras}, de {formatarData(dados.regrasPublicadasEm)}
          </Dado>
          <Dado rotulo="Aceitação">Aceites em {formatarData(dados.regrasAceitesEm ?? new Date().toISOString())}</Dado>
        </dl>
      </section>
    </>
  );
}

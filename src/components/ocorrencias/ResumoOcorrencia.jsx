// src/components/ocorrencias/ResumoOcorrencia.jsx
// O resumo antes de confirmar (mockup: "Antes de confirmar a submissão, ainda vê um resumo").
import { SeloUrgencia } from './SelosOcorrencia.jsx';
import { LOCAIS, TIPOS } from './formatosOcorrencia.js';

export default function ResumoOcorrencia({ valores, opcoes }) {
  const { Icone, texto } = TIPOS[valores.tipo];
  const lista = valores.local !== 'NENHUM' ? opcoes[LOCAIS[valores.local].campo] : [];
  const nomeLocal = lista.find((x) => x.id === valores.idLocal)?.nome;
  const imagem = valores.foto?.previa ?? valores.foto?.url;

  return (
    <section className="cartao" aria-labelledby="titulo-resumo">
      <h2 id="titulo-resumo" className="titulo-seccao">
        Confirme a ocorrência
      </h2>
      <p className="mt-1 text-sm text-secundario">Veja se está tudo certo. Pode voltar atrás para corrigir.</p>

      <div className="mt-5 rounded-cartao border border-contorno p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-controle bg-suave text-principal">
            <Icone className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-apoio font-semibold uppercase tracking-wide text-principal">{texto}</p>
            <h3 className="mt-0.5 text-lg font-semibold leading-snug">{valores.titulo.trim()}</h3>
            <div className="mt-2">
              <SeloUrgencia urgencia={valores.urgencia} />
            </div>
          </div>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{valores.descricao.trim()}</p>

        <dl className="mt-4 grid gap-3 border-t border-contorno pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-apoio text-secundario">Horta</dt>
            <dd className="font-semibold">{opcoes.horta.nome}</dd>
          </div>
          <div>
            <dt className="text-apoio text-secundario">Local</dt>
            <dd className="font-semibold">{nomeLocal ? `${LOCAIS[valores.local].texto} · ${nomeLocal}` : 'Sem associação'}</dd>
          </div>
        </dl>

        {imagem ? (
          <img src={imagem} alt="Fotografia da ocorrência" className="mt-4 max-h-64 w-full rounded-controle object-cover sm:w-auto" />
        ) : (
          <p className="mt-4 text-apoio text-secundario">Sem fotografia.</p>
        )}
      </div>
    </section>
  );
}

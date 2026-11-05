// src/components/candidaturas/CartaoHorta.jsx
// O cartão de uma horta, com o mesmo aspeto dos cartões da página das hortas
// (imagem em cima, ícone + nome, rua), mas sem ser uma ligação.
// Usado no passo "Rever" e no detalhe da candidatura.
import ImagemHorta from '../gestaoHorta/ImagemHorta.jsx';
import { IconeMapaPin } from '../gerais/Icones.jsx';

export default function CartaoHorta({ horta, rotulo = 'Horta da candidatura', nota }) {
  if (!horta) return null;

  const concelho = horta.codigoPostal?.concelho;

  return (
    <section className="cartao overflow-hidden p-0" aria-label={rotulo}>
      <ImagemHorta fotoUrl={horta.fotoUrl} className="border-b border-contorno" />

      <div className="p-5">
        <p className="text-apoio font-medium uppercase tracking-wide text-secundario">{rotulo}</p>

        <div className="mt-3 flex items-start gap-2">
          <IconeMapaPin className="mt-0.5 shrink-0 text-principal" />
          <h2 className="font-semibold leading-snug">{horta.nome}</h2>
        </div>

        <p className="mt-1 pl-6.5 text-apoio text-secundario">
          {horta.moradaLn1}
          {concelho ? `, ${concelho}` : ''}
        </p>

        {nota && <p className="mt-4 text-apoio text-secundario">{nota}</p>}
      </div>
    </section>
  );
}

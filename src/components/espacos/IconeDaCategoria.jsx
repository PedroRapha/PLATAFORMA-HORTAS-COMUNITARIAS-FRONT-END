// src/components/espacos/IconeDaCategoria.jsx
// O ícone de uma categoria: a imagem do iconeUrl, se existir; senão, a etiqueta genérica.
import { useState } from 'react';
import { IconeCategoria } from './IconesEspacos.jsx';

const TAMANHOS = {
  sm: { caixa: 'h-6 w-6 rounded-md', icone: 'h-3.5 w-3.5' },
  md: { caixa: 'h-11 w-11 rounded-controle', icone: 'h-5 w-5' },
};

export default function IconeDaCategoria({ categoria, tamanho = 'md' }) {
  // Se a imagem não carregar (endereço errado ou apagado), mostra-se o ícone genérico
  const [falhou, setFalhou] = useState(false);
  const { caixa, icone } = TAMANHOS[tamanho];
  // A API só aceita http(s); confirmamos de novo antes de o pôr num <img>
  const url = categoria?.iconeUrl && /^https?:\/\//i.test(categoria.iconeUrl) ? categoria.iconeUrl : null;

  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center overflow-hidden bg-suave text-principal ${caixa}`}>
      {url && !falhou ? (
        <img src={url} alt="" className="h-full w-full object-cover" onError={() => setFalhou(true)} />
      ) : (
        <IconeCategoria className={icone} />
      )}
    </span>
  );
}

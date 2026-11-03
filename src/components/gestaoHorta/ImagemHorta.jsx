import { useState } from 'react';

export const IMAGEM_HORTA_PADRAO = '/horta-padrao.svg';

// Acrescenta transformações do Cloudinary ao endereço, logo a seguir a "/upload/":
//   c_fill,w_...,h_...  → recorta para a largura e altura pedidas (sem deformar)
//   f_auto              → o formato mais leve que o browser aceita (ex.: WebP)
//   q_auto              → a qualidade mais baixa sem diferença visível
// Uma foto de 4 MB passa a ter dezenas de KB.
const urlOtimizado = (url, largura) => {
  const altura = Math.round((largura * 9) / 16);
  return url.replace('/upload/', `/upload/c_fill,w_${largura},h_${altura},f_auto,q_auto/`);
};

export default function ImagemHorta({ fotoUrl, largura = 600, prioritaria = false, className = '' }) {
  // Se a foto falhar (apagada, sem ligação...), passa a mostrar a imagem por defeito.
  // Guarda-se o endereço que falhou: se a horta mudar de foto, volta a tentar.
  const [urlComErro, setUrlComErro] = useState(null);

  const usarPadrao = !fotoUrl || urlComErro === fotoUrl;
  const src = usarPadrao ? IMAGEM_HORTA_PADRAO : urlOtimizado(fotoUrl, largura);

  return (
    // aspect-video = 16:9. O espaço fica reservado ANTES de a imagem chegar,
    // por isso o texto por baixo não "salta" quando ela aparece.
    <div className={`aspect-video w-full overflow-hidden bg-suave ${className}`}>
      <img
        src={src}
        // alt vazio: a imagem é decorativa, porque o nome da horta já está escrito ao lado.
        // Assim, os leitores de ecrã não a descrevem duas vezes.
        alt=""
        // lazy: só descarrega quando está prestes a aparecer no ecrã.
        // A imagem grande do topo de uma página (prioritaria) carrega logo.
        loading={prioritaria ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => !usarPadrao && setUrlComErro(fotoUrl)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

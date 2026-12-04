import { useRef, useState } from 'react';
import { IconeFotografia } from './IconesOcorrencias.jsx';

const TIPOS_ACEITES = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO = 15 * 1024 * 1024; // 15 MB antes de reduzir (as fotografias dos telemóveis são grandes)
const LADO_MAXIMO = 1600;

// Reduz a imagem: desenha-a num canvas mais pequeno e exporta em JPEG (qualidade 0,82)
const comprimir = (ficheiro) =>
  new Promise((resolver, rejeitar) => {
    const imagem = new Image();
    const endereco = URL.createObjectURL(ficheiro);
    imagem.onload = () => {
      const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(imagem.width * escala);
      canvas.height = Math.round(imagem.height * escala);
      canvas.getContext('2d').drawImage(imagem, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(endereco);
      canvas.toBlob(
        (blob) => (blob ? resolver(new File([blob], 'ocorrencia.jpg', { type: 'image/jpeg' })) : rejeitar(new Error('falhou'))),
        'image/jpeg',
        0.82,
      );
    };
    imagem.onerror = () => {
      URL.revokeObjectURL(endereco);
      rejeitar(new Error('ilegivel'));
    };
    imagem.src = endereco;
  });

export default function CampoFoto({ valor, aoMudar, erro, desativado }) {
  const entrada = useRef(null);
  const [aPreparar, setAPreparar] = useState(false);
  const [erroLocal, setErroLocal] = useState('');

  // Troca o valor e liberta da memória a pré-visualização antiga.
  // (Não se liberta ao sair do ecrã: o passo "Rever" ainda mostra a imagem.)
  const mudar = (novo) => {
    if (valor?.previa) URL.revokeObjectURL(valor.previa);
    aoMudar(novo);
  };

  const escolher = async (evento) => {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = ''; // para se poder escolher o mesmo ficheiro outra vez
    if (!ficheiro) return;
    setErroLocal('');
    if (!TIPOS_ACEITES.includes(ficheiro.type)) return setErroLocal('Escolha uma imagem JPG, PNG ou WebP.');
    if (ficheiro.size > TAMANHO_MAXIMO) return setErroLocal('A imagem é demasiado grande (máximo 15 MB).');

    setAPreparar(true);
    try {
      const reduzido = await comprimir(ficheiro);
      mudar({ ficheiro: reduzido, previa: URL.createObjectURL(reduzido) });
    } catch {
      setErroLocal('Não foi possível ler esta imagem. Experimente outra.');
    } finally {
      setAPreparar(false);
    }
  };

  const imagem = valor?.previa ?? valor?.url;
  const mensagem = erroLocal || erro;

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">
        Fotografia <span className="font-normal text-secundario">(opcional)</span>
      </p>

      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={escolher} className="sr-only" tabIndex={-1} aria-hidden="true" />

      {imagem ? (
        <div className="flex items-center gap-4 rounded-controle border border-contorno p-3">
          <img src={imagem} alt="Fotografia escolhida" className="h-20 w-20 shrink-0 rounded-controle object-cover sm:h-24 sm:w-24" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => entrada.current?.click()} disabled={desativado} className="botao-secundario">
              Trocar
            </button>
            <button type="button" onClick={() => mudar(null)} disabled={desativado} className="inline-flex min-h-11 items-center rounded-controle px-3 text-sm font-semibold text-erro hover:bg-erro-fundo">
              Remover
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={desativado || aPreparar}
          className="flex w-full flex-col items-center gap-2 rounded-controle border-2 border-dashed border-contorno px-4 py-6 text-center transition-colors hover:border-principal hover:bg-suave/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-principal disabled:opacity-60"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-suave text-principal">
            <IconeFotografia className="h-6 w-6" />
          </span>
          <span className="text-sm font-semibold">{aPreparar ? 'A preparar a imagem…' : 'Tirar ou escolher fotografia'}</span>
          <span className="text-apoio text-secundario">JPG, PNG ou WebP. Ajuda o Gestor a perceber o problema.</span>
        </button>
      )}

      {mensagem && (
        <p role="alert" className="mt-1.5 text-apoio text-erro">
          {mensagem}
        </p>
      )}
    </div>
  );
}

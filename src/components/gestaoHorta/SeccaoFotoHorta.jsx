import { useRef, useState } from 'react';
import ImagemHorta from './ImagemHorta.jsx';
import { AlertaErro, AlertaSucesso } from '../gerais/CamposFormulario.jsx';
import {
  obterAssinaturaFoto,
  enviarFotoCloudinary,
  atualizarHorta,
} from '../../services/horta.service.js';

const TIPOS_ACEITES = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANHO_MAXIMO_MB = 5;

export default function SeccaoFotoHorta({ horta, aoAtualizar, aoSessaoExpirada }) {
  // Referência ao <input type="file"> escondido (o botão "Carregar foto" clica nele)
  const seletor = useRef(null);

  const [estado, setEstado] = useState(''); // '' | 'a-enviar' | 'a-remover'
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [aConfirmarRemover, setAConfirmarRemover] = useState(false);

  const ocupado = estado !== '';

  // ---- Guardar (ou remover) a foto na horta: PATCH /hortas/:id ----
  // Devolve true se correu bem.
  const guardarNaHorta = async (fotoUrl, fotoPublicId) => {
    const { ok, status, corpo } = await atualizarHorta(horta.id, { fotoUrl, fotoPublicId });

    if (ok) {
      aoAtualizar(corpo.dados.horta); // a página fica com a horta nova (e a foto nova)
      return true;
    }
    if (status === 401) {
      aoSessaoExpirada();
      return false;
    }
    setErro(corpo.erros?.foto?.[0] ?? corpo.mensagem ?? 'Não foi possível guardar a foto.');
    return false;
  };

  // ---- O utilizador escolheu um ficheiro ----
  const aoEscolherFicheiro = async (e) => {
    const ficheiro = e.target.files?.[0];
    e.target.value = ''; // permite escolher o mesmo ficheiro outra vez, se for preciso
    if (!ficheiro) return;

    setErro('');
    setMensagem('');

    // Verificações rápidas ANTES de enviar (o Cloudinary também recusa outros formatos)
    if (!TIPOS_ACEITES.includes(ficheiro.type)) {
      setErro('Escolha uma imagem JPG, PNG ou WebP.');
      return;
    }
    if (ficheiro.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      setErro(`A imagem tem de ter no máximo ${TAMANHO_MAXIMO_MB} MB.`);
      return;
    }

    setEstado('a-enviar');
    try {
      // 1. Assinatura do nosso back-end
      const assinaturaResp = await obterAssinaturaFoto(horta.id);
      if (assinaturaResp.status === 401) return aoSessaoExpirada();
      if (!assinaturaResp.ok) {
        setErro(assinaturaResp.corpo.mensagem ?? 'Não tem permissão para alterar a foto.');
        return;
      }

      // 2. Envio para o Cloudinary
      const envio = await enviarFotoCloudinary(ficheiro, assinaturaResp.corpo.dados.assinatura);
      if (!envio.ok) {
        // O Cloudinary explica o erro em corpo.error.message (em inglês)
        console.error('Cloudinary:', envio.corpo.error?.message);
        setErro('Não foi possível carregar a imagem. Tente novamente.');
        return;
      }

      // 3. Guardar na horta
      const guardada = await guardarNaHorta(envio.corpo.secure_url, envio.corpo.public_id);
      if (guardada) setMensagem('Foto atualizada.');
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setEstado('');
    }
  };

  // ---- Remover a foto (depois da confirmação) ----
  const remover = async () => {
    setErro('');
    setMensagem('');
    setEstado('a-remover');
    try {
      // null nos dois campos = remover. O back-end apaga a imagem do Cloudinary.
      const removida = await guardarNaHorta(null, null);
      if (removida) setMensagem('Foto removida com sucesso.');
    } catch {
      setErro('Não foi possível ligar ao servidor. Verifique a sua ligação.');
    } finally {
      setEstado('');
      setAConfirmarRemover(false);
    }
  };

  return (
    <section className="cartao mt-6" aria-labelledby="titulo-foto">
      <h2 id="titulo-foto" className="titulo-seccao">
        Foto da horta
      </h2>
      <p className="mt-1 text-sm text-secundario">
        Aparece no cartão da horta. JPG, PNG ou WebP, até {TAMANHO_MAXIMO_MB} MB. Prefira uma foto na horizontal.
      </p>

      <AlertaSucesso>{mensagem}</AlertaSucesso>
      <AlertaErro>{erro}</AlertaErro>

      {/* Pré-visualização: no telemóvel ocupa a largura toda; em ecrãs maiores fica mais pequena */}
      <div className="mt-6 max-w-md">
        <ImagemHorta
          fotoUrl={horta.fotoUrl}
          largura={800}
          prioritaria
          className="rounded-cartao border border-contorno"
        />
        {!horta.fotoUrl && (
          <p className="mt-2 text-apoio text-secundario">Sem foto.</p>
        )}
      </div>

      {/* O seletor de ficheiros do browser fica escondido; o botão abaixo abre-o */}
      <input
        ref={seletor}
        type="file"
        accept={TIPOS_ACEITES.join(',')}
        onChange={aoEscolherFicheiro}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {aConfirmarRemover ? (
        <div className="mt-6 rounded-cartao border border-aviso/30 bg-aviso-fundo p-4" role="alertdialog" aria-labelledby="pergunta-remover-foto">
          <p id="pergunta-remover-foto" className="text-sm">
            Remover a foto desta horta?
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setAConfirmarRemover(false)} disabled={ocupado} className="botao-secundario">
              Cancelar
            </button>
            <button type="button" onClick={remover} disabled={ocupado} className="botao-principal">
              {estado === 'a-remover' ? 'A remover…' : 'Remover'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => seletor.current?.click()}
            disabled={ocupado}
            className="botao-principal"
          >
            {estado === 'a-enviar' ? 'A carregar…' : horta.fotoUrl ? 'Trocar foto' : 'Carregar foto'}
          </button>
          {horta.fotoUrl && (
            <button
              type="button"
              onClick={() => {
                setMensagem('');
                setAConfirmarRemover(true);
              }}
              disabled={ocupado}
              className="botao-secundario"
            >
              Remover foto
            </button>
          )}
        </div>
      )}
    </section>
  );
}

// src/components/ocorrencias/formatosOcorrencia.js
// Os textos, cores e ícones das ocorrências, e as datas (sempre no fuso de Lisboa).
import { IconeAgua, IconeAvaria, IconeOutro, IconePraga, IconeVedacao } from './IconesOcorrencias.jsx';

// Os mesmos limites do back-end (config/ocorrencias.js)
export const LIMITES = { TITULO_MIN: 5, TITULO_MAX: 150, DESCRICAO_MIN: 10, DESCRICAO_MAX: 2000, RESPOSTA_MAX: 2000 };

export const TIPOS = {
  AVARIA_EQUIPAMENTO: { texto: 'Avaria de equipamento', curto: 'Avaria', Icone: IconeAvaria, exemplo: 'Ferramenta partida, rega que não liga…' },
  FUGA_AGUA: { texto: 'Fuga de água', curto: 'Fuga de água', Icone: IconeAgua, exemplo: 'Torneira a pingar, tubo rebentado…' },
  VEDACAO: { texto: 'Vedação', curto: 'Vedação', Icone: IconeVedacao, exemplo: 'Rede rasgada, portão estragado…' },
  PRAGA_DOENCA: { texto: 'Praga ou doença', curto: 'Praga/doença', Icone: IconePraga, exemplo: 'Pulgões, míldio, lesmas…' },
  OUTRO: { texto: 'Outro', curto: 'Outro', Icone: IconeOutro, exemplo: 'Outro problema na horta.' },
};

// A urgência: texto, explicação e cores (o selo e o botão escolhido)
export const URGENCIAS = {
  BAIXA: { texto: 'Baixa', ajuda: 'Pode esperar', selo: 'bg-fundo text-secundario', escolhido: 'border-secundario/50 bg-fundo text-texto' },
  MEDIA: { texto: 'Média', ajuda: 'Tratar nos próximos dias', selo: 'bg-aviso-fundo text-aviso', escolhido: 'border-aviso/60 bg-aviso-fundo text-aviso' },
  ALTA: { texto: 'Alta', ajuda: 'Urgente: risco ou estrago a aumentar', selo: 'bg-erro-fundo text-erro', escolhido: 'border-erro/60 bg-erro-fundo text-erro' },
};

export const ESTADOS = {
  ABERTA: { texto: 'Aberta', explicacao: 'Comunicada. O Gestor ainda não a analisou.', selo: 'bg-suave text-principal' },
  EM_ANALISE: { texto: 'Em análise', explicacao: 'O Gestor está a tratar do problema.', selo: 'bg-aviso-fundo text-aviso' },
  ENCAMINHADA: { texto: 'Encaminhada', explicacao: 'Enviada ao Administrador.', selo: 'bg-fundo text-secundario' },
  RESOLVIDA: { texto: 'Resolvida', explicacao: 'O problema foi tratado.', selo: 'bg-sucesso-fundo text-sucesso' },
};

export const LOCAIS = {
  NENHUM: { texto: 'Sem associação' },
  TALHAO: { texto: 'Talhão', campo: 'talhoes', artigo: 'o talhão' },
  RECURSO: { texto: 'Recurso', campo: 'recursos', artigo: 'o recurso' },
  ZONA_COMUM: { texto: 'Zona comum', campo: 'zonas', artigo: 'a zona comum' },
};

// "Recurso · Enxada" (ou "Sem associação")
export const textoLocal = (local) => (local ? `${LOCAIS[local.tipo].texto} · ${local.nome}` : 'Sem local associado');

const FUSO = 'Europe/Lisbon';
const fmtDataHora = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fmtDia = new Intl.DateTimeFormat('pt-PT', { timeZone: FUSO, day: 'numeric', month: 'short' });
export const formatarDataHora = (iso) => fmtDataHora.format(new Date(iso));

// "há 5 min", "há 3 h", "há 2 dias", depois "12 nov."
export const haQuanto = (iso) => {
  const min = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return 'agora mesmo';
  if (min < 60) return `há ${min} min`;
  if (min < 24 * 60) return `há ${Math.floor(min / 60)} h`;
  const dias = Math.floor(min / (24 * 60));
  return dias <= 6 ? `há ${dias} ${dias === 1 ? 'dia' : 'dias'}` : fmtDia.format(new Date(iso));
};

// Confirma o formulário antes de enviar (as mesmas regras do back-end).
// Devolve { campo: 'erro' } (vazio = está bom)
export const validarOcorrencia = (d) => {
  const erros = {};
  if (!d.tipo) erros.tipo = 'Escolha o tipo de problema.';
  if (d.titulo.trim().length < LIMITES.TITULO_MIN) erros.titulo = `O título tem de ter pelo menos ${LIMITES.TITULO_MIN} caracteres.`;
  if (d.descricao.trim().length < LIMITES.DESCRICAO_MIN) erros.descricao = `Descreva o problema com pelo menos ${LIMITES.DESCRICAO_MIN} caracteres.`;
  if (!d.urgencia) erros.urgencia = 'Escolha a urgência.';
  if (d.local !== 'NENHUM' && !d.idLocal) erros.idLocal = `Escolha ${LOCAIS[d.local].artigo}.`;
  return erros;
};

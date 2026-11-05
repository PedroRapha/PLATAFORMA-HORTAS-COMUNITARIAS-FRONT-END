// src/components/candidaturas/formatosCandidatura.js
// Pequenas funções para mostrar os dados das candidaturas de forma legível.
// Ficam num só sítio para que todas as páginas escrevam as coisas da mesma maneira.

// id 1 → "CA-001" (a referência que o candidato vê)
export const referencia = (id) => `CA-${String(id).padStart(3, '0')}`;

// Valores do enum PapelPretendido → texto
export const NOMES_PAPEL = {
  UTILIZADOR_TALHAO: 'Utilizador de Talhão',
  COLABORADOR: 'Colaborador',
};

// "2026-10-14T10:30:00.000Z" → "14/10/2026"
export const formatarData = (iso) => (iso ? new Date(iso).toLocaleDateString('pt-PT') : '—');

// "https://.../comprovativo_xyz.pdf" → "PDF" (para mostrar o tipo do documento)
export const tipoDocumento = (url = '') => url.split('.').pop()?.toUpperCase() ?? 'Documento';

// A morada numa só linha: "Rua das Flores, 18, 1.º Esq., 4000-200 Porto"
export const moradaCompleta = ({ moradaLn1, moradaLn2, codPostal, concelho }) =>
  [moradaLn1, moradaLn2, [codPostal, concelho].filter(Boolean).join(' ')].filter(Boolean).join(', ');

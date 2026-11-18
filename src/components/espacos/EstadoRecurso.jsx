// src/components/espacos/EstadoRecurso.jsx
// Os estados de um recurso e o selo que os mostra.

export const ESTADOS_RECURSO = [
  {
    valor: 'DISPONIVEL',
    texto: 'Disponível',
    explicacao: 'Pode ser reservado.',
    selo: 'bg-sucesso-fundo text-sucesso',
    ponto: 'bg-sucesso',
  },
  {
    valor: 'EM_MANUTENCAO',
    texto: 'Em manutenção',
    explicacao: 'Fora de uso por agora.',
    selo: 'bg-aviso-fundo text-aviso',
    ponto: 'bg-aviso',
  },
  {
    valor: 'INATIVO',
    texto: 'Inativo',
    explicacao: 'Retirado. Só o Gestor o vê.',
    selo: 'border border-contorno bg-fundo text-secundario',
    ponto: 'bg-secundario',
  },
];

export const dadosEstado = (valor) => ESTADOS_RECURSO.find((e) => e.valor === valor) ?? ESTADOS_RECURSO[0];

export default function EstadoRecurso({ estado }) {
  const { texto, selo, ponto } = dadosEstado(estado);
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-apoio font-semibold ${selo}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${ponto}`} />
      {texto}
    </span>
  );
}

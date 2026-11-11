
const ESTADOS = {
  PENDENTE: { texto: 'Pendente', classes: 'bg-aviso-fundo text-aviso' },
  APROVADA: { texto: 'Aprovada', classes: 'bg-sucesso-fundo text-sucesso' },
  ATRIBUIDA: { texto: 'Atribuída', classes: 'bg-sucesso-fundo text-sucesso' },
  REPROVADA: { texto: 'Reprovada', classes: 'bg-erro-fundo text-erro' },
  CANCELADA: { texto: 'Cancelada', classes: 'bg-desativado text-texto-desativado' },
};

export default function EstadoCandidatura({ estado }) {
  const { texto, classes } = ESTADOS[estado] ?? { texto: estado, classes: 'bg-suave text-secundario' };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-apoio font-medium ${classes}`}>
      {texto}
    </span>
  );
}

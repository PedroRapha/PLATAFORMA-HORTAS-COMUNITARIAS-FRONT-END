import {
  IconeBandeira,
  IconeCaixa,
  IconeCalendario,
  IconeDescanso,
  IconeDocumento,
  IconeRegador,
  IconeRelogio,
  IconeSino,
} from './IconesInicio.jsx';

export const LIGACOES = [
  { id: 'como-funciona', texto: 'Como funciona' },
  { id: 'participar', texto: 'Participar' },
  { id: 'funcionalidades', texto: 'Funcionalidades' },
  { id: 'regras', texto: 'Regras' },
  { id: 'perguntas', texto: 'Perguntas' },
];

export const PASSOS = [
  { titulo: 'Crie a sua conta', texto: 'Só precisa de um email e de uma palavra-passe.' },
  { titulo: 'Candidate-se a uma horta', texto: 'Escolha a horta e o papel, envie os documentos pedidos e aceite as regras da horta.' },
  { titulo: 'O gestor avalia', texto: 'Recebe uma notificação com a decisão. Se for recusada, vê o motivo.' },
  { titulo: 'Comece a participar', texto: 'Recebe um talhão por um período definido, ou passa a colaborar nas zonas comuns.' },
];

export const PAPEIS = [
  {
    chave: 'ut',
    titulo: 'Utilizador de Talhão',
    resumo: 'Para quem quer cultivar o seu próprio espaço.',
    pontos: [
      'Recebe um talhão por um período definido, que pode pedir para renovar',
      'Divide o talhão em canteiros e regista culturas e colheitas',
      'Planeia regas e tarefas e reserva ferramentas partilhadas',
    ],
  },
  {
    chave: 'col',
    titulo: 'Colaborador',
    resumo: 'Para quem quer ajudar a horta a funcionar.',
    pontos: [
      'Participa na manutenção das zonas comuns de uma horta',
      'Recebe tarefas do gestor e regista o que fez',
      'Reserva ferramentas e comunica problemas',
    ],
  },
];

// A primeira é a principal (cartão largo)
export const FUNCIONALIDADES = [
  {
    chave: 'cultivo',
    titulo: 'Canteiros, culturas e histórico',
    texto: 'Divida o talhão em canteiros, registe plantações e colheitas e consulte tudo o que já se fez em cada talhão.',
  },
  { chave: 'tarefas', Icone: IconeRegador, titulo: 'Tarefas e regas', texto: 'Planeie regas, adubações e manutenções e saiba o que falta fazer.' },
  { chave: 'reservas', Icone: IconeCaixa, titulo: 'Reserva de ferramentas', texto: 'Motoenxadas, carrinhos e outras ferramentas partilhadas, sem conflitos de horário.' },
  { chave: 'ocorrencias', Icone: IconeBandeira, titulo: 'Ocorrências', texto: 'Comunique fugas de água, avarias ou pragas, com fotografia, e acompanhe a resposta.' },
  { chave: 'notificacoes', Icone: IconeSino, titulo: 'Notificações', texto: 'Decisões das candidaturas, fim do talhão e devoluções, sem ter de procurar.' },
];

export const REGRAS = [
  { Icone: IconeCalendario, titulo: 'Talhões por um período definido', texto: 'Cada talhão é atribuído com data de início e de fim. Antes do fim, pode pedir a renovação.' },
  { Icone: IconeDescanso, titulo: 'Descanso do solo', texto: 'Depois de uma atribuição, o talhão pode ficar alguns dias em descanso antes de passar a outra pessoa.' },
  { Icone: IconeRelogio, titulo: 'Ferramentas reservadas e devolvidas a horas', texto: 'As ferramentas partilhadas reservam-se com antecedência e devolvem-se até ao fim do período.' },
  { Icone: IconeDocumento, titulo: 'Cada horta tem o seu regulamento', texto: 'Lê-o e aceita-o ao candidatar-se. Os problemas comunicam-se ao gestor através de ocorrências.' },
];

export const PONTOS = [
  { valor: '100', texto: 'pontos para começar', tom: 'principal' },
  { valor: '−1', texto: 'por cada minuto de atraso na devolução', tom: 'erro' },
  { valor: '−20', texto: 'se não levantar uma ferramenta reservada', tom: 'erro' },
  { valor: '100', texto: 'de novo, após 30 dias sem infrações', tom: 'principal' },
];

export const PERGUNTAS = [
  { pergunta: 'Tenho de pagar para usar a plataforma?', resposta: 'Não. Criar conta e candidatar-se é gratuito.' },
  {
    pergunta: 'Posso candidatar-me a mais do que uma horta?',
    resposta: 'Sim. Só não pode ter duas candidaturas pendentes para o mesmo papel na mesma horta, e só pode colaborar numa horta de cada vez.',
  },
  { pergunta: 'Quanto tempo fico com o talhão?', resposta: 'Durante o período definido na atribuição. Antes do fim, pode pedir a renovação ao gestor.' },
  {
    pergunta: 'O que acontece se me atrasar a devolver uma ferramenta?',
    resposta: 'Por cada minuto de atraso, é descontado 1 ponto do seu saldo. Com saldo 0, não pode fazer novas reservas até o saldo ser reposto, o que acontece após 30 dias sem infrações.',
  },
  {
    pergunta: 'Como me torno Gestor de uma horta?',
    resposta: 'Os gestores são designados pela entidade responsável pela horta (por exemplo, a câmara municipal) e associados à horta pelo administrador da plataforma.',
  },
  { pergunta: 'Esqueci-me da palavra-passe. E agora?', resposta: 'Na página de entrada, escolha «Esqueceu-se da palavra-passe?» e receberá um link seguro no seu email.' },
];

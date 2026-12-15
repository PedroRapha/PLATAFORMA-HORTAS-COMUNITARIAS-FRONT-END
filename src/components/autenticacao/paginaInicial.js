// A página por onde cada perfil começa (usada no Login, na NavBar e no cabeçalho público)
export function paginaInicial(perfilAtual) {
  const papel = perfilAtual?.papel?.abreviacao;
  const idHorta = perfilAtual?.horta?.id;
  switch (papel) {
    case "ADM":
      return "/hortas";
    case "GES":
      return idHorta ? `/hortas/${idHorta}/talhoes` : "/painel";
    case "UT": {
      const talhao = perfilAtual?.talhaoAtual;

      if (talhao && Number(talhao.idHorta) === Number(idHorta)) {
        return `/hortas/${talhao.idHorta}/talhoes/${talhao.id}`;
      }

      // Salvaguarda para um perfil sem atribuição atual correspondente.
      return "/minhas-atribuicoes";
    }
    case "COL":
      return idHorta
        ? `/hortas/${idHorta}/tarefas`
        : "/painel";
    default:
      return "/painel";
  }
};

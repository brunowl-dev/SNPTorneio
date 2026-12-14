// Página pública: só lê dados e mostra.

const $ = (id) => document.getElementById(id);
let ultimoDesenho = ""; // evita redesenhar quando nada mudou

function textoDaSituacao(fases) {
  const fase = faseAtual(fases);
  const faltam = fase.partidas.filter(estaPendente).length;
  if (fase === fases.at(-1)) return "Só falta a final";
  return `${fase.nome}: ${faltam === 1 ? "falta 1 partida" : `faltam ${faltam} partidas`}`;
}

function mostrarInscricoes(jogadores) {
  document.body.classList.remove("tem-campeao");
  $("titulo").textContent = "Torneio Pokémon SNP";
  $("situacao").textContent = "O chaveamento sai em breve";
  $("titulo-inscritos").textContent =
    jogadores.length === 0 ? "Ninguém inscrito ainda"
    : jogadores.length === 1 ? "1 jogador inscrito"
    : `${jogadores.length} jogadores inscritos`;
  $("inscritos").replaceChildren(...jogadores.map((j) => criar("li", "", j.nome)));
}

function mostrarTorneio(partidas) {
  const fases = agruparPorFase(partidas);
  const campeao = buscarCampeao(fases);
  document.body.classList.toggle("tem-campeao", campeao !== null);
  $("titulo").textContent = campeao ? campeao.nome : "Torneio Pokémon SNP";
  $("situacao").textContent = campeao ? "venceu o Torneio Pokémon SNP" : textoDaSituacao(fases);
  desenharChaveamento($("chaveamento"), partidas);
}

async function atualizar() {
  try {
    const partidas = await api.listarPartidas();
    const temChaveamento = partidas.length > 0;
    const jogadores = temChaveamento ? [] : await api.listarJogadores();

    const desenho = JSON.stringify([partidas, jogadores]);
    if (desenho !== ultimoDesenho) {
      if (temChaveamento) mostrarTorneio(partidas);
      else mostrarInscricoes(jogadores);
      $("secao-chaveamento").hidden = !temChaveamento;
      $("secao-inscritos").hidden = temChaveamento;
      ultimoDesenho = desenho;
    }
    $("erro").hidden = true;
  } catch (erro) {
    console.error(erro);
    if (!ultimoDesenho) $("situacao").textContent = "Torneio fora do ar no momento";
    $("erro").textContent = ultimoDesenho
      ? "Sem conexão com o servidor. Os dados abaixo podem estar desatualizados."
      : "Não foi possível carregar o torneio. A página tenta de novo sozinha.";
    $("erro").hidden = false;
  }
}

$("aviso-demo").hidden = CENARIO_DEMO === null;
atualizar();
setInterval(() => {
  if (!document.hidden) atualizar(); // aba em segundo plano não gasta o servidor
}, INTERVALO_ATUALIZACAO_MS);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) atualizar();
});

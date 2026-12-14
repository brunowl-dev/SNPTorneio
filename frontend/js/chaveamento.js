// Desenha o chaveamento. Usado pela página pública e pela admin.

// Cria um elemento. O texto entra por textContent, nunca como HTML,
// então um nome de jogador com "<script>" aparece como texto comum.
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function nomeDaFase(fase, totalDeFases) {
  const nomes = ["Final", "Semifinal", "Quartas", "Oitavas"];
  return nomes[totalDeFases - fase] ?? `${fase}ª fase`;
}

// Recebe a lista de partidas da API e devolve uma lista de fases,
// cada uma com suas partidas em ordem de posição.
function agruparPorFase(partidas) {
  const total = Math.max(0, ...partidas.map((p) => p.fase));
  return Array.from({ length: total }, (_, i) => ({
    numero: i + 1,
    nome: nomeDaFase(i + 1, total),
    partidas: partidas
      .filter((p) => p.fase === i + 1)
      .sort((a, b) => a.posicao - b.posicao),
  }));
}

// Na primeira fase, lado vazio significa que o outro jogador passa direto.
const passaDireto = (p) => p.fase === 1 && (!p.jogador1 || !p.jogador2);
const temOsDoisJogadores = (p) => Boolean(p.jogador1 && p.jogador2);
const estaPendente = (p) => p.vencedor_id === null && !passaDireto(p);

// Primeira fase que ainda tem partida pendente (ou a final, se acabou tudo).
function faseAtual(fases) {
  return fases.find((f) => f.partidas.some(estaPendente)) ?? fases.at(-1);
}

// Devolve o jogador campeão, ou null se a final não acabou.
function buscarCampeao(fases) {
  const final = fases.at(-1)?.partidas[0];
  if (!final || final.vencedor_id === null) return null;
  return [final.jogador1, final.jogador2].find((j) => j?.id === final.vencedor_id) ?? null;
}

function desenharLado(partida, jogador, placar) {
  const venceu = jogador !== null && partida.vencedor_id === jogador.id;
  const lado = criar("div", "lado");
  if (venceu) lado.classList.add("venceu");
  if (!jogador) lado.classList.add("vazio");

  const textoVazio = passaDireto(partida) ? "Sem adversário" : "A definir";
  const nome = criar("span", "nome", jogador ? jogador.nome : textoVazio);
  if (jogador) nome.title = jogador.nome;
  lado.append(nome);
  if (venceu) lado.append(criar("span", "so-leitor", "venceu"));
  if (placar !== null) lado.append(criar("span", "placar", placar));
  return lado;
}

function desenharPartida(partida, aoEditar) {
  const vaga = criar("li", "vaga");
  if (partida.vencedor_id !== null) vaga.classList.add("decidida");
  if (partida.jogador1 || partida.jogador2) vaga.classList.add("tem-jogador");

  const cartao = criar("div", "partida");
  cartao.append(
    desenharLado(partida, partida.jogador1, partida.placar1),
    desenharLado(partida, partida.jogador2, partida.placar2),
  );
  vaga.append(cartao);

  if (aoEditar && temOsDoisJogadores(partida)) {
    const texto = partida.vencedor_id === null ? "Registrar resultado" : "Corrigir resultado";
    const botao = criar("button", "editar", texto);
    botao.type = "button";
    botao.setAttribute("aria-label", `${texto}: ${partida.jogador1.nome} contra ${partida.jogador2.nome}`);
    botao.addEventListener("click", () => aoEditar(partida));
    cartao.append(botao);
  }
  return vaga;
}

// container: onde desenhar. aoEditar: função chamada ao clicar numa partida (só admin).
function desenharChaveamento(container, partidas, aoEditar) {
  const fases = agruparPorFase(partidas);
  const abas = criar("div", "abas");
  const arvore = criar("div", "arvore");

  // No celular só uma fase aparece por vez; as abas escolhem qual.
  function mostrarFase(numero) {
    [...abas.children].forEach((aba, i) => aba.setAttribute("aria-pressed", i + 1 === numero));
    [...arvore.children].forEach((coluna, i) => coluna.classList.toggle("ativa", i + 1 === numero));
  }

  for (const fase of fases) {
    const aba = criar("button", "aba", fase.nome);
    aba.type = "button";
    aba.addEventListener("click", () => {
      container.dataset.fase = fase.numero; // lembra a escolha para o próximo desenho
      mostrarFase(fase.numero);
    });
    abas.append(aba);

    const coluna = criar("section", "fase");
    const lista = criar("ol", "vagas");
    lista.append(...fase.partidas.map((p) => desenharPartida(p, aoEditar)));
    coluna.append(criar("h2", "fase-nome", fase.nome), lista);
    arvore.append(coluna);
  }

  container.replaceChildren(abas, arvore);

  // Se a pessoa já escolheu uma aba, mantém. Senão, abre na fase atual.
  const escolhida = Number(container.dataset.fase);
  mostrarFase(escolhida >= 1 && escolhida <= fases.length ? escolhida : faseAtual(fases).numero);
}

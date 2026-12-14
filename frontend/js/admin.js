// Página admin: login, jogadores, montagem do chaveamento e resultados.

const $ = (id) => document.getElementById(id);

let jogadores = [];
let posicoes = [];           // ids na ordem do chaveamento; null = sem adversário
let posicaoEscolhida = null; // primeira posição clicada numa troca
let partidaAberta = null;    // partida do diálogo de resultado
let jogadorAberto = null;    // jogador do diálogo de nome

// ---------- Mensagens ----------

function mostrarErro(texto) {
  $("sucesso").textContent = "";
  $("erro").textContent = texto;
  $("erro").hidden = !texto;
  if (texto) $("erro").scrollIntoView({ block: "center" });
}

function mostrarSucesso(texto) {
  mostrarErro("");
  $("sucesso").textContent = texto;
}

// Executa uma ação da API. Devolve true se deu certo.
// campoDeErro: onde mostrar o erro quando há um diálogo aberto por cima da página.
async function executar(acao, mensagem, campoDeErro) {
  try {
    await acao();
  } catch (erro) {
    console.error(erro);
    if (erro.status === 401) {
      sair("Sua sessão terminou. Entre de novo.");
    } else if (campoDeErro) {
      campoDeErro.textContent = erro.message;
      campoDeErro.hidden = false;
    } else {
      mostrarErro(erro.message);
    }
    return false;
  }
  if (mensagem) mostrarSucesso(mensagem);
  return true;
}

function confirmar(pergunta, textoDoBotao) {
  const dialogo = $("dialogo-confirmar");
  $("texto-confirmar").textContent = pergunta;
  $("botao-confirmar").textContent = textoDoBotao;
  dialogo.returnValue = "nao";
  dialogo.showModal();
  return new Promise((resolver) => {
    dialogo.addEventListener("close", () => resolver(dialogo.returnValue === "sim"), { once: true });
  });
}

// ---------- Telas ----------

function mostrarTela(nome) {
  for (const tela of ["login", "preparo", "resultados"]) {
    $(`tela-${tela}`).hidden = tela !== nome;
  }
  $("menu").hidden = nome === "login";
}

async function carregar() {
  await executar(async () => {
    const partidas = await api.listarPartidas();
    if (partidas.length > 0) {
      mostrarResultados(partidas);
    } else {
      jogadores = await api.listarJogadores();
      mostrarPreparo();
    }
  });
}

function sair(mensagem = "") {
  apagarToken();
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  mostrarTela("login");
  mostrarErro(mensagem);
}

// ---------- Login ----------

$("form-login").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  try {
    const resposta = await api.entrar(form.username.value, form.password.value);
    guardarToken(resposta.access_token);
  } catch (erro) {
    mostrarErro(erro.status === 401 ? "Usuário ou senha incorretos." : erro.message);
    return;
  }
  form.reset();
  mostrarErro("");
  await carregar();
});

$("sair").addEventListener("click", () => sair());

// ---------- Jogadores ----------

function mostrarPreparo() {
  mostrarTela("preparo");
  $("titulo-jogadores").textContent = `Jogadores (${jogadores.length})`;
  $("sem-jogadores").hidden = jogadores.length > 0;
  $("lista-jogadores").replaceChildren(...jogadores.map(desenharJogador));

  // Só refaz a ordem se alguém entrou ou saiu; corrigir um nome não embaralha nada.
  const naOrdem = posicoes.filter((id) => id !== null).sort((a, b) => a - b).join();
  const atuais = jogadores.map((j) => j.id).sort((a, b) => a - b).join();
  if (naOrdem !== atuais) sortear();
  else desenharConfrontos();
}

function desenharJogador(jogador) {
  const item = criar("li");
  const corrigir = criar("button", "botao-linha", "Corrigir");
  const remover = criar("button", "botao-linha", "Remover");
  corrigir.type = remover.type = "button";
  corrigir.setAttribute("aria-label", `Corrigir nome de ${jogador.nome}`);
  remover.setAttribute("aria-label", `Remover ${jogador.nome}`);

  corrigir.addEventListener("click", () => {
    jogadorAberto = jogador;
    $("form-nome").elements.nome.value = jogador.nome;
    $("erro-nome").hidden = true;
    $("dialogo-nome").showModal();
  });
  remover.addEventListener("click", async () => {
    if (!(await confirmar(`Remover ${jogador.nome} do torneio?`, "Remover"))) return;
    if (await executar(() => api.removerJogador(jogador.id), `${jogador.nome} saiu da lista.`)) {
      await carregar();
    }
  });

  item.append(criar("span", "nome", jogador.nome), corrigir, remover);
  return item;
}

$("form-jogador").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const campo = $("nome-jogador");
  const nome = campo.value.trim();
  if (!nome) return;
  if (await executar(() => api.criarJogador(nome), `${nome} entrou na lista.`)) {
    campo.value = "";
    await carregar();
  }
  campo.focus();
});

$("form-nome").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nome = evento.target.elements.nome.value.trim();
  if (!nome) return;
  const salvou = await executar(
    () => api.renomearJogador(jogadorAberto.id, nome), "Nome salvo.", $("erro-nome"),
  );
  if (!salvou) return;
  $("dialogo-nome").close();
  await carregar();
});

// ---------- Montagem da primeira fase ----------

// Embaralha os jogadores e completa com null até uma potência de 2.
// Os null ficam espalhados, sempre no segundo lado de um confronto.
function sortear() {
  const ids = jogadores.map((j) => j.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }

  let tamanho = 2;
  while (tamanho < ids.length) tamanho *= 2;
  const confrontos = tamanho / 2;
  const semAdversario = new Set(); // alterna entre o começo e o fim da lista
  for (let i = 0; i < tamanho - ids.length; i++) {
    semAdversario.add(i % 2 === 0 ? i / 2 : confrontos - (i + 1) / 2);
  }

  posicoes = [];
  for (let c = 0; c < confrontos; c++) {
    posicoes.push(ids.shift() ?? null);
    posicoes.push(semAdversario.has(c) ? null : ids.shift() ?? null);
  }
  posicaoEscolhida = null;
  desenharConfrontos();
}

function desenharConfrontos() {
  const bastante = jogadores.length >= 2;
  $("sortear").hidden = $("criar-chaveamento").hidden = !bastante;
  if (!bastante) {
    $("ajuda-montagem").textContent = "Adicione pelo menos 2 jogadores para montar os confrontos.";
    $("confrontos").replaceChildren();
    return;
  }

  const nomes = new Map(jogadores.map((j) => [j.id, j.nome]));
  let confrontoVazio = false;
  const itens = [];
  for (let i = 0; i < posicoes.length; i += 2) {
    if (posicoes[i] === null && posicoes[i + 1] === null) confrontoVazio = true;
    const item = criar("li");
    item.append(desenharPosicao(i, nomes), desenharPosicao(i + 1, nomes));
    itens.push(item);
  }
  $("confrontos").replaceChildren(...itens);
  $("criar-chaveamento").disabled = confrontoVazio;
  $("ajuda-montagem").textContent =
    posicaoEscolhida !== null ? "Agora clique em quem vai trocar de lugar com a posição marcada."
    : confrontoVazio ? "Há um confronto sem ninguém. Troque um dos lados por um jogador."
    : "Para trocar dois lugares, clique em um e depois no outro.";
}

function desenharPosicao(indice, nomes) {
  const id = posicoes[indice];
  const botao = criar("button", id === null ? "posicao vazio" : "posicao", nomes.get(id) ?? "Sem adversário");
  botao.type = "button";
  botao.setAttribute("aria-pressed", indice === posicaoEscolhida);
  botao.addEventListener("click", () => {
    if (posicaoEscolhida === null) {
      posicaoEscolhida = indice;
    } else {
      const outra = posicaoEscolhida;
      [posicoes[outra], posicoes[indice]] = [posicoes[indice], posicoes[outra]];
      posicaoEscolhida = null;
    }
    desenharConfrontos();
    document.querySelectorAll(".posicao")[indice].focus();
  });
  return botao;
}

$("sortear").addEventListener("click", sortear);

$("criar-chaveamento").addEventListener("click", async () => {
  const confirmou = await confirmar(
    "Criar o chaveamento com estes confrontos? Depois disso não dá para adicionar nem remover jogadores.",
    "Criar chaveamento",
  );
  if (!confirmou) return;
  if (await executar(() => api.criarChaveamento(posicoes), "Chaveamento criado.")) {
    delete $("chaveamento").dataset.fase; // chaveamento novo começa na fase atual
    await carregar();
  }
});

// ---------- Resultados ----------

function mostrarResultados(partidas) {
  mostrarTela("resultados");
  const campeao = buscarCampeao(agruparPorFase(partidas));
  const prontas = partidas.filter((p) => estaPendente(p) && temOsDoisJogadores(p)).length;
  $("resumo-resultados").textContent =
    campeao ? `${campeao.nome} venceu o torneio.`
    : prontas === 1 ? "1 partida pronta para receber resultado."
    : `${prontas} partidas prontas para receber resultado.`;
  desenharChaveamento($("chaveamento"), partidas, abrirResultado);
}

function abrirResultado(partida) {
  partidaAberta = partida;
  const campos = $("form-resultado").elements;
  $("placar-nome1").textContent = partida.jogador1.nome;
  $("placar-nome2").textContent = partida.jogador2.nome;
  campos.placar1.value = partida.placar1 ?? "";
  campos.placar2.value = partida.placar2 ?? "";
  $("apagar-resultado").hidden = partida.vencedor_id === null;
  $("erro-resultado").hidden = true;
  $("dialogo-resultado").showModal();
}

$("form-resultado").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const campos = evento.target.elements;
  const placar1 = Number(campos.placar1.value);
  const placar2 = Number(campos.placar2.value);
  if (placar1 === placar2) {
    $("erro-resultado").textContent = "A partida precisa de um vencedor. Os placares não podem ser iguais.";
    $("erro-resultado").hidden = false;
    return;
  }
  const salvou = await executar(
    () => api.salvarResultado(partidaAberta.id, placar1, placar2), "Resultado salvo.", $("erro-resultado"),
  );
  if (!salvou) return;
  $("dialogo-resultado").close();
  await carregar();
});

$("apagar-resultado").addEventListener("click", async () => {
  const apagou = await executar(
    () => api.apagarResultado(partidaAberta.id), "Resultado apagado.", $("erro-resultado"),
  );
  if (!apagou) return;
  $("dialogo-resultado").close();
  await carregar();
});

$("apagar-chaveamento").addEventListener("click", async () => {
  const confirmou = await confirmar(
    "Apagar o chaveamento e todos os resultados? Os jogadores continuam cadastrados.",
    "Apagar chaveamento",
  );
  if (!confirmou) return;
  if (await executar(() => api.apagarChaveamento(), "Chaveamento apagado.")) await carregar();
});

// ---------- Início ----------

document.querySelectorAll("[data-fechar]").forEach((botao) => {
  botao.addEventListener("click", () => botao.closest("dialog").close());
});
$("aviso-demo").hidden = CENARIO_DEMO === null;
$("link-publico").href = `index.html${location.search}`;

if (lerToken()) carregar();
else mostrarTela("login");

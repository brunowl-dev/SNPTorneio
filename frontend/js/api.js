// Todas as conversas com o back-end passam por aqui: uma função por endpoint.
// O formato de cada pedido e resposta está em API.md.

class ErroApi extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status; // código HTTP, ou 0 se nem chegou ao servidor
  }
}

const CHAVE_TOKEN = CENARIO_DEMO === null ? "snp-token" : "snp-token-demo";
const lerToken = () => sessionStorage.getItem(CHAVE_TOKEN);
const guardarToken = (token) => sessionStorage.setItem(CHAVE_TOKEN, token);
const apagarToken = () => sessionStorage.removeItem(CHAVE_TOKEN);

// O FastAPI manda erros em "detail": um texto (HTTPException)
// ou uma lista de objetos com "msg" (erro de validação, 422).
function mensagemDeErro(status, corpo) {
  const detalhe = corpo?.detail;
  if (typeof detalhe === "string") return detalhe;
  if (Array.isArray(detalhe)) return detalhe.map((item) => item.msg).join(". ");
  return `O servidor respondeu com erro ${status}.`;
}

async function pedir(metodo, caminho, dados) {
  if (CENARIO_DEMO !== null) return responderDemo(metodo, caminho);

  const opcoes = { method: metodo, headers: {}, cache: "no-store" };
  if (lerToken()) opcoes.headers.Authorization = `Bearer ${lerToken()}`;

  if (dados instanceof URLSearchParams) {
    opcoes.body = dados; // formulário (só o login usa)
  } else if (dados !== undefined) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(dados);
  }

  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, opcoes);
  } catch {
    throw new ErroApi(0, "Não foi possível falar com o servidor. Confira se ele está ligado.");
  }

  if (resposta.status === 204) return null; // 204 = deu certo e não tem corpo
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new ErroApi(resposta.status, mensagemDeErro(resposta.status, corpo));
  if (corpo === null) throw new ErroApi(resposta.status, "O servidor respondeu algo que não é JSON.");
  return corpo;
}

const api = {
  // Públicos
  listarJogadores: () => pedir("GET", "/jogadores"),
  listarPartidas: () => pedir("GET", "/partidas"),

  // Login
  entrar: (username, password) =>
    pedir("POST", "/token", new URLSearchParams({ username, password })),

  // Só admin
  criarJogador: (nome) => pedir("POST", "/jogadores", { nome }),
  renomearJogador: (id, nome) => pedir("PUT", `/jogadores/${id}`, { nome }),
  removerJogador: (id) => pedir("DELETE", `/jogadores/${id}`),
  criarChaveamento: (posicoes) => pedir("POST", "/chaveamento", { posicoes }),
  apagarChaveamento: () => pedir("DELETE", "/chaveamento"),
  salvarResultado: (id, placar1, placar2) =>
    pedir("PUT", `/partidas/${id}/resultado`, { placar1, placar2 }),
  apagarResultado: (id) => pedir("DELETE", `/partidas/${id}/resultado`),
};

// Dados de exemplo do modo demonstração (veja config.js).
// São respostas fixas, no mesmo formato descrito em API.md. Nada aqui é calculado:
// gerar o chaveamento e avançar vencedores é trabalho do back-end.

const JOGADORES_DEMO = [
  { id: 1, nome: "Bidu" },
  { id: 2, nome: "Carlão" },
  { id: 3, nome: "Nanda" },
  { id: 4, nome: "Pastel" },
  { id: 5, nome: "Tchela" },
  { id: 6, nome: "Zé do Magikarp" },
  { id: 7, nome: "Gui" },
];
const [BIDU, CARLAO, NANDA, PASTEL, TCHELA, ZE, GUI] = JOGADORES_DEMO;

const PRIMEIRA_FASE_DEMO = [
  { id: 1, fase: 1, posicao: 1, jogador1: BIDU, jogador2: null, placar1: null, placar2: null, vencedor_id: 1 },
  { id: 2, fase: 1, posicao: 2, jogador1: CARLAO, jogador2: NANDA, placar1: 1, placar2: 2, vencedor_id: 3 },
  { id: 3, fase: 1, posicao: 3, jogador1: PASTEL, jogador2: TCHELA, placar1: 2, placar2: 0, vencedor_id: 4 },
];

const PARTIDAS_DEMO = {
  inscricoes: [],
  andamento: [
    ...PRIMEIRA_FASE_DEMO,
    { id: 4, fase: 1, posicao: 4, jogador1: ZE, jogador2: GUI, placar1: null, placar2: null, vencedor_id: null },
    { id: 5, fase: 2, posicao: 1, jogador1: BIDU, jogador2: NANDA, placar1: null, placar2: null, vencedor_id: null },
    { id: 6, fase: 2, posicao: 2, jogador1: PASTEL, jogador2: null, placar1: null, placar2: null, vencedor_id: null },
    { id: 7, fase: 3, posicao: 1, jogador1: null, jogador2: null, placar1: null, placar2: null, vencedor_id: null },
  ],
  fim: [
    ...PRIMEIRA_FASE_DEMO,
    { id: 4, fase: 1, posicao: 4, jogador1: ZE, jogador2: GUI, placar1: 2, placar2: 1, vencedor_id: 6 },
    { id: 5, fase: 2, posicao: 1, jogador1: BIDU, jogador2: NANDA, placar1: 0, placar2: 2, vencedor_id: 3 },
    { id: 6, fase: 2, posicao: 2, jogador1: PASTEL, jogador2: ZE, placar1: 1, placar2: 2, vencedor_id: 6 },
    { id: 7, fase: 3, posicao: 1, jogador1: NANDA, jogador2: ZE, placar1: 2, placar2: 3, vencedor_id: 6 },
  ],
};

function responderDemo(metodo, caminho) {
  if (metodo === "GET" && caminho === "/jogadores") return JOGADORES_DEMO;
  if (metodo === "GET" && caminho === "/partidas") {
    return PARTIDAS_DEMO[CENARIO_DEMO] ?? PARTIDAS_DEMO.andamento;
  }
  if (metodo === "POST" && caminho === "/token") {
    return { access_token: "demo", token_type: "bearer" };
  }
  throw new ErroApi(0, "O modo demonstração não salva alterações. Conecte o back-end para usar esta ação.");
}

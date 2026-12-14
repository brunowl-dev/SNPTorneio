// Configurações do site. É o único arquivo que muda entre o seu PC e o servidor.

// Endereço da API. "/api" serve quando o site e a API estão no mesmo endereço.
// Se a API estiver em outra porta, use por exemplo "http://localhost:8000/api"
// (nesse caso o back-end precisa liberar CORS).
const API_URL = "/api";

// De quanto em quanto tempo a página pública busca novidades.
const INTERVALO_ATUALIZACAO_MS = 30000;

// Modo demonstração: mostra dados de exemplo, sem precisar do back-end.
// Abra a página com um destes finais no endereço:
//   ?demo=inscricoes   ?demo=andamento   ?demo=fim
const CENARIO_DEMO = new URLSearchParams(location.search).get("demo");

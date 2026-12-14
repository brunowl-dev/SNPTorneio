# SNPTorneio

Aplicação que eu fiz para exibir um torneio dos meus amigos.

Todo ano o grupo SNP abre um servidor de Minecraft. O deste ano roda um modpack de Pokémon e termina com um torneio. Este site mostra o chaveamento e os resultados:

- **Página pública:** qualquer um acompanha as partidas, sem login.
- **Página admin:** cadastro de jogadores, montagem do chaveamento e registro de resultados.

## Quem fez o quê

- **Front-end: feito pelo Claude** (Claude Code, da Anthropic). Isso inclui tudo na pasta `frontend/` e o contrato da API em `API.md`.
- **Back-end: feito por mim**, em Python com FastAPI. O objetivo do projeto é praticar a construção de APIs, e o Claude entra só com orientação.

## Situação atual

- [x] Front-end
- [x] Contrato da API
- [ ] Back-end

Enquanto o back-end não fica pronto, o site funciona em modo demonstração, com dados de exemplo.

## Como ver o front-end

Precisa só do Python instalado:

```
cd frontend
python -m http.server 5500
```

Depois abra no navegador:

| Endereço | O que mostra |
|---|---|
| `http://localhost:5500/?demo=inscricoes` | Antes do chaveamento |
| `http://localhost:5500/?demo=andamento` | Torneio em andamento |
| `http://localhost:5500/?demo=fim` | Torneio com campeão |
| `http://localhost:5500/admin.html?demo=inscricoes` | Admin: jogadores e montagem |
| `http://localhost:5500/admin.html?demo=andamento` | Admin: resultados |

No modo demonstração a página admin aceita qualquer usuário e senha, e nada é salvo.

## Organização

```
API.md                   contrato entre o front-end e o back-end
frontend/
  index.html             página pública
  admin.html             página admin
  css/style.css          visual das duas páginas
  js/config.js           endereço da API e modo demonstração
  js/api.js              todas as chamadas à API
  js/chaveamento.js      desenho do chaveamento
  js/publico.js          lógica da página pública
  js/admin.js            lógica da página admin
  js/demo.js             dados de exemplo
```

O front-end usa HTML, CSS e JavaScript puros, sem framework e sem etapa de build.

## Créditos

As fontes Sofia Sans e Sofia Sans Extra Condensed são distribuídas sob a SIL Open Font License (`frontend/fonts/OFL.txt`).

Projeto de fãs, sem ligação com a Nintendo, a Game Freak ou a The Pokémon Company.

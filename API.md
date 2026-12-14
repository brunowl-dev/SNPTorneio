# Contrato da API

O front-end (pasta `frontend/`) espera que o back-end siga este documento. Se você quiser mudar algo aqui, tudo bem: o único arquivo do front que conversa com a API é `frontend/js/api.js`.

Todos os caminhos começam com `/api`. O formato do torneio é **mata-mata simples**: perdeu, saiu.

## Resumo

| Método | Caminho | Para quê | Login? | Sucesso |
|---|---|---|---|---|
| GET | `/api/jogadores` | Listar jogadores | não | 200 |
| GET | `/api/partidas` | Listar todas as partidas | não | 200 |
| POST | `/api/token` | Entrar como admin | não | 200 |
| POST | `/api/jogadores` | Cadastrar jogador | **sim** | 201 |
| PUT | `/api/jogadores/{id}` | Corrigir o nome | **sim** | 200 |
| DELETE | `/api/jogadores/{id}` | Remover jogador | **sim** | 204 |
| POST | `/api/chaveamento` | Criar o chaveamento | **sim** | 201 |
| DELETE | `/api/chaveamento` | Apagar chaveamento e resultados | **sim** | 204 |
| PUT | `/api/partidas/{id}/resultado` | Registrar ou corrigir resultado | **sim** | 200 |
| DELETE | `/api/partidas/{id}/resultado` | Apagar resultado | **sim** | 204 |

Respostas `204` não têm corpo.

## Objetos

### Jogador

```json
{ "id": 3, "nome": "Nanda" }
```

`nome` tem de 1 a 30 caracteres e não se repete.

### Partida

```json
{
  "id": 2,
  "fase": 1,
  "posicao": 2,
  "jogador1": { "id": 2, "nome": "Carlão" },
  "jogador2": { "id": 3, "nome": "Nanda" },
  "placar1": 1,
  "placar2": 2,
  "vencedor_id": 3
}
```

| Campo | Significado |
|---|---|
| `fase` | 1 é a primeira fase. O maior número é a final. |
| `posicao` | Ordem da partida dentro da fase, de cima para baixo, começando em 1. |
| `jogador1`, `jogador2` | Um Jogador, ou `null` se ainda não foi definido. |
| `placar1`, `placar2` | Batalhas vencidas por cada um, ou `null` se não houve resultado. |
| `vencedor_id` | `id` de quem venceu, ou `null` se a partida está pendente. |

Os campos vazios precisam vir como `null`. Não deixe o campo de fora do JSON.

**Quem enfrenta quem na fase seguinte:** os vencedores das posições 1 e 2 se enfrentam na posição 1 da próxima fase, os das posições 3 e 4 na posição 2, e assim por diante. O vencedor da posição ímpar vira `jogador1`, o da par vira `jogador2`.

**Sem adversário:** se o número de jogadores não é 2, 4, 8, 16…, sobram lugares vazios na primeira fase. Nessas partidas um dos lados é `null`, os placares são `null` e `vencedor_id` já vem preenchido com quem está lá. Esse jogador já aparece na fase 2.

## Endpoints públicos

### GET /api/jogadores

`200` com uma lista de Jogador. Sem ninguém cadastrado, devolve `[]`.

### GET /api/partidas

`200` com uma lista de Partida, com **todas as fases**, inclusive as que ainda não têm jogadores definidos. Com 8 lugares são 7 partidas: 4 + 2 + 1. A ordem da lista não importa.

Enquanto o chaveamento não existe, devolve `[]` (não é erro 404). É assim que o front descobre em que momento o torneio está:

- `[]`: ainda em inscrições.
- Final com `vencedor_id` nulo: em andamento.
- Final com `vencedor_id` preenchido: acabou, e esse é o campeão.

Há exemplos completos em `frontend/js/demo.js`.

## Login

### POST /api/token

Segue o formato do tutorial de segurança do FastAPI. Os dados vão como **formulário** (`application/x-www-form-urlencoded`), não como JSON, com os campos `username` e `password`.

`200`:

```json
{ "access_token": "texto-do-token", "token_type": "bearer" }
```

`401` se o usuário ou a senha estiverem errados.

Para ler formulários, o FastAPI precisa do pacote `python-multipart`. O tutorial explica: https://fastapi.tiangolo.com/pt/tutorial/security/first-steps/

Nos endpoints com login, o front manda o token neste cabeçalho:

```
Authorization: Bearer texto-do-token
```

Se o token faltar, for inválido ou tiver vencido, responda `401`. O front volta sozinho para a tela de login.

## Endpoints do admin

### POST /api/jogadores

Recebe `{ "nome": "Nanda" }`. Devolve `201` com o Jogador criado.

- `409`: já existe alguém com esse nome, ou o chaveamento já foi criado.
- `422`: nome vazio ou longo demais.

### PUT /api/jogadores/{id}

Recebe `{ "nome": "Nanda" }`. Devolve `200` com o Jogador atualizado. Erros: `404`, `409` (nome repetido), `422`.

### DELETE /api/jogadores/{id}

Devolve `204`. Erros: `404`, ou `409` se o chaveamento já foi criado.

### POST /api/chaveamento

Recebe os lugares da primeira fase, de cima para baixo. O front já sorteou ou arrumou a ordem; `null` é um lugar sem adversário.

```json
{ "posicoes": [1, null, 2, 3, 4, 5, 6, 7] }
```

Aqui os confrontos são 1 × ninguém, 2 × 3, 4 × 5 e 6 × 7.

Devolve `201` com a lista completa de Partida, igual ao `GET /api/partidas`.

- `409`: já existe um chaveamento.
- `422`: a quantidade de lugares não é 2, 4, 8, 16…; um jogador não existe, falta ou está repetido; ou há um confronto com dois `null`.

### DELETE /api/chaveamento

Apaga todas as partidas e mantém os jogadores. Devolve `204`, ou `404` se não há chaveamento.

### PUT /api/partidas/{id}/resultado

Recebe:

```json
{ "placar1": 1, "placar2": 2 }
```

O back-end descobre o vencedor pelo placar e o coloca na partida da fase seguinte. Devolve `200` com a Partida atualizada. Serve também para corrigir um resultado já registrado.

- `404`: a partida não existe.
- `409`: falta um dos jogadores, ou a partida seguinte já tem resultado (é preciso apagar aquele antes).
- `422`: placar negativo ou empate.

### DELETE /api/partidas/{id}/resultado

Volta a partida para pendente e tira o jogador da fase seguinte. Devolve `204`.

- `404`: a partida não existe.
- `409`: a partida não tem resultado para apagar, ou a seguinte já tem resultado.

## Erros

O front mostra ao admin o texto que vier em `detail`, então vale escrever mensagens claras em português:

```json
{ "detail": "Já existe um jogador com esse nome." }
```

Esse é o formato padrão do `HTTPException`. O formato de lista que o FastAPI usa nos erros de validação (`422` automático) também funciona, mas essas mensagens aparecem em inglês.

## Rodando o front

Sem back-end, dentro da pasta `frontend/`:

```
python -m http.server 5500
```

Depois abra:

- `http://localhost:5500/?demo=inscricoes`, `?demo=andamento` ou `?demo=fim`
- `http://localhost:5500/admin.html?demo=andamento`

O modo demonstração usa respostas fixas e não salva nada. Sem `?demo`, as páginas chamam a API de verdade.

Com o back-end pronto há dois caminhos:

1. **O próprio FastAPI entrega a pasta `frontend/`.** Site e API ficam no mesmo endereço e não há o que configurar. Documentação: https://fastapi.tiangolo.com/pt/tutorial/static-files/
2. **Site e API em portas diferentes.** Mude `API_URL` em `frontend/js/config.js` e libere CORS no back-end. Documentação: https://fastapi.tiangolo.com/pt/tutorial/cors/

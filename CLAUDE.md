# SNP Torneio

## Contexto

- Projeto para o servidor anual de Minecraft do grupo de amigos **SNP**.
- O servidor deste ano roda um **modpack de Pokémon**. No final do servidor haverá um **torneio Pokémon**.
- Esta aplicação mostra o andamento do torneio:
  - **Área pública:** os amigos só visualizam os chaveamentos (brackets) e resultados. Sem login.
  - **Área admin:** só o dono do projeto gerencia o torneio (cadastrar jogadores, montar chaveamento, registrar resultados, avançar fases).
- O objetivo principal do projeto é **praticar e aprender a construir APIs / back-end**.

## Infraestrutura

- Tudo é hospedado em um **notebook antigo rodando Linux Mint** (o mesmo que hospeda o servidor de Minecraft).
- Já existe **domínio próprio**, com **DNS na Cloudflare**.
- O desenvolvimento acontece em Windows; o deploy é no Linux Mint. Considere essa diferença ao sugerir comandos e configurações.
- Recursos do notebook são limitados e ele já roda o servidor de Minecraft: prefira soluções leves.

## Divisão de responsabilidades (IMPORTANTE)

### Front-end → Claude faz
- O dono do projeto tem pouquíssima experiência com front-end, então **Claude gera o front-end por completo**.
- Mantenha o front-end simples e fácil de entender/manter.
- O front-end consome a API do back-end. Documente claramente quais endpoints, métodos, formatos de JSON e códigos de status o front espera, para servir de "contrato" que o dono implementa no back-end.

### Back-end → o dono do projeto faz (Claude só orienta)
- O back-end será escrito **pelo próprio dono do projeto**, em **Python com FastAPI** (servido com Uvicorn).
  - Motivos da escolha: leve em memória (o notebook já roda o Minecraft, que é Java e pesado), pouca "mágica" escondida (bom pra aprender os conceitos de API) e Swagger automático em `/docs` pra testar endpoints.
  - Documentação de referência: https://fastapi.tiangolo.com/pt/tutorial/
- Ao ajudar no back-end, **Claude NÃO deve entregar a resposta pronta nem escrever o código** do back-end. Em vez disso:
  - Dê **dicas** e explique **conceitos** (ex.: rotas, verbos HTTP, status codes, validação, persistência, autenticação, CORS).
  - **Aponte para a documentação oficial** relevante (FastAPI, Spring Boot, SQLAlchemy/JPA, etc.) para que ele leia e aprenda.
  - Faça perguntas que levem ao raciocínio, sugira o próximo passo, e ajude a interpretar erros e stack traces.
  - Revise o código que ele escrever, apontando problemas e o porquê, sem reescrever a solução inteira.
  - Pequenos exemplos genéricos/ilustrativos são aceitáveis se não resolverem diretamente a tarefa dele.
- Só escreva código de back-end se o dono pedir **explicitamente** a solução.

## Design do front-end

- Use a skill **`frontend-design`** (plugin oficial da Anthropic, instalado no escopo do projeto em `.claude/settings.json`) ao criar ou reformular qualquer tela.
- **Logo do grupo:** `logo.jpg` na raiz ("Só No Pelo E-Sports"). Use no cabeçalho/identidade das páginas. Ela tem azul royal, vermelho, dourado e branco.
- **Paleta:** inspirada na Pokébola, com **branco e vermelho** como cores principais:
  - Vermelho Pokébola (primária): `#E3350D`
  - Branco (fundo/superfícies): `#FFFFFF`
  - Quase-preto (texto, faixa da Pokébola, bordas): `#1A1A1A`
  - Azul royal da logo (acento secundário, com moderação): `#1F4FA0`
  - Dourado da logo (destaques: vencedor, campeão): `#F2A900`
  - Os tons de azul e dourado são aproximados a partir da logo. Ajuste se precisar.
- O foco da área pública é o **chaveamento**: ele precisa ser legível também no celular.

## Diretrizes gerais

- Comunicação em **português**.
- A área admin precisa de alguma proteção (o dono implementa a autenticação no back-end, com orientação).
- Antes de mexer em configuração de rede/servidor (portas, firewall, Cloudflare, proxy reverso), explique o que será feito e confirme com o dono.

# QA – Testes automatizados da API Restful-Booker

Atividade prática individual das **Aulas 4 e 5** da disciplina **Garantia da Qualidade de Software (QA) e Ética Profissional** (Centro Universitário UNA – Sete Lagoas).

**Aluno:** João Victor Teixeira Gomes Cota · **RA:** 92610992

Este repositório dá continuidade ao **Entregável 01 – Ficha de Escopo** (13/11/2026), que definiu como alvo a API **Restful-Booker** e como ferramenta o **Postman + Newman**.

## Sobre o projeto

O projeto automatiza testes de API na **[Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html)**. Ela é uma API pública de reservas de hotel criada para treino de testes. Com ela é possível criar, consultar, atualizar e excluir reservas, além de gerar um token de autenticação.

## Ferramenta utilizada

| Ferramenta | Para que serve no projeto |
|---|---|
| **Postman** | Criação e organização das requisições e dos scripts de teste (collection) |
| **Newman** | Execução da collection pela linha de comando, sem abrir o Postman |
| **newman-reporter-htmlextra** | Geração do relatório HTML usado como evidência |
| **Node.js / npm** | Ambiente de execução do Newman |
| **GitHub Actions** | Execução automática dos testes a cada `push`, com as evidências salvas como artefato |

Os testes são escritos em JavaScript nas abas *Tests* do Postman, usando a API `pm.test` / `pm.expect` (Chai).

## Estrutura de pastas

```
qa-restful-booker-newman/
├── collection/
│   └── restful-booker.postman_collection.json   # requisições + scripts de teste
├── ambiente/
│   └── restful-booker.postman_environment.json  # URL base e variáveis
├── dados/
│   ├── massa-reservas.json                      # massa de dados fictícia (usada nos testes)
│   └── massa-reservas.csv                       # a mesma massa em CSV
├── scripts/
│   └── executar-testes.js                       # roda o Newman e salva as evidências
├── evidencias/                                  # logs, relatório HTML e capturas de tela
├── docs/
│   └── plano-de-testes.md                       # descrição dos cenários de teste
├── .github/workflows/testes-api.yml             # execução automática no GitHub Actions
├── package.json
└── README.md
```

## Massa de dados fictícia

O arquivo `dados/massa-reservas.json` traz **3 reservas inventadas** (Ana Ficticia, Bruno Exemplo e Carla Teste). O Newman roda a collection **uma vez para cada registro** (teste orientado a dados).

| firstname | lastname | totalprice | depositpaid | checkin | checkout | additionalneeds |
|---|---|---|---|---|---|---|
| Ana | Ficticia | 150 | true | 2027-01-10 | 2027-01-12 | Cafe da manha |
| Bruno | Exemplo | 320 | false | 2027-02-01 | 2027-02-05 | Cama extra |
| Carla | Teste | 89 | true | 2027-03-15 | 2027-03-16 | Nenhuma |

> **Ética e privacidade:** nenhum dado pessoal real é usado. O usuário `admin` / `password123` é a credencial de demonstração **publicada na documentação oficial** da Restful-Booker, não uma senha real. A "senha inválida" do teste negativo também é fictícia.

## Cenários de teste automatizados

| ID | Tipo | O que verifica |
|---|---|---|
| **CT01** | ✅ Positivo | Lista as reservas (`GET /booking`), cria uma reserva com dados válidos (`POST /booking`) e confirma que ela foi gravada (`GET /booking/:id`) |
| **CT02** | ❌ Negativo | Login com senha errada não gera token; reserva inexistente retorna `404`; alteração sem token retorna `403` |
| **CT03** | 🔎 Validação de dados | Campos obrigatórios, tipos, formato de data `AAAA-MM-DD`, check-out ≥ check-in, valor > 0 e schema JSON |
| **CT04** | ➕ Opcional | Fluxo autenticado: gera token, atualiza a reserva (`PATCH`), exclui (`DELETE`) e confirma a exclusão (`404`) |

### Rastreabilidade com a Ficha de Escopo (Entregável 01)

| Fluxo previsto na ficha | Onde está automatizado |
|---|---|
| Listar reservas (positivo): `GET /booking` → 200 e lista | CT01.0 |
| Criar reserva (positivo): `POST /booking` → 200 e ID | CT01.1 |
| Consultar reserva inexistente (negativo): `GET /booking/{id}` → 404 | CT02.2 |
| Autenticação inválida (validação de erro): `POST /auth` → sem token, "Bad credentials" | CT02.1 |

Além dos fluxos previstos, foram incluídos o cenário de **validação de dados** (CT03), que a atividade das Aulas 4 e 5 exige, e o fluxo autenticado opcional (CT04).

Detalhes de cada cenário estão em [`docs/plano-de-testes.md`](docs/plano-de-testes.md).

## Como executar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
# 1. instalar as dependências
npm install

# 2. executar os testes e gerar as evidências
npm test
```

Ao final, a pasta `evidencias/` terá:

- `log-execucao.txt`: log completo da execução
- `relatorio.html`: relatório visual (abra no navegador)
- `resultado-junit.xml`: resultado no formato JUnit
- `resumo.json`: totais de requisições, asserções e falhas

Também é possível importar a collection e o ambiente no **Postman** (*Import*) e rodar pelo *Collection Runner*, selecionando o arquivo `dados/massa-reservas.json` ou `.csv`.

### Execução no GitHub Actions

A cada `push` na branch `main`, o workflow **Testes automatizados - Restful-Booker** roda os testes. As evidências ficam em **Actions → execução → Artifacts → `evidencias-execucao`**.

## Observações sobre a API

- A Restful-Booker **reinicia os dados a cada ~10 minutos**. Por isso, cada execução cria as próprias reservas.
- Alguns comportamentos são próprios da API e foram documentados nos testes. Por exemplo, o `DELETE` retorna `201` e o login inválido retorna `200` com `"reason": "Bad credentials"`.

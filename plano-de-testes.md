# Plano de testes – API Restful-Booker

- **Aplicação:** Restful-Booker (https://restful-booker.herokuapp.com)
- **Ferramenta:** Postman + Newman
- **Massa de dados:** `dados/massa-reservas.json` (3 registros fictícios; cada cenário roda 3 vezes)
- **Ambiente:** `ambiente/restful-booker.postman_environment.json`

---

## CT01 – Cenário positivo: criar reserva com dados válidos

| | |
|---|---|
| **Pré-condição** | API no ar; massa de dados carregada |
| **Passos** | 0. `GET /booking` · 1. `POST /booking` com os dados do registro da massa · 2. `GET /booking/{id}` com o id retornado |
| **Resultado esperado** | Listagem com status `200` e lista de reservas com `bookingid`; criação com status `200`; `bookingid` numérico; dados retornados iguais aos enviados; tempo de resposta < 5 s; consulta devolve o mesmo hóspede |

## CT02 – Cenário negativo: requisições inválidas devem ser recusadas

| | |
|---|---|
| **Pré-condição** | Reserva criada no CT01 |
| **Passos** | 1. `POST /auth` com senha inválida · 2. `GET /booking/999999999` · 3. `PUT /booking/{id}` sem token |
| **Resultado esperado** | 1. Sem token e `reason = "Bad credentials"` · 2. Status `404` / `Not Found` · 3. Status `403` / `Forbidden` |

## CT03 – Validação de dados: estrutura e regras da reserva

| | |
|---|---|
| **Pré-condição** | Reserva criada no CT01 |
| **Passos** | `GET /booking/{id}` e validação do corpo da resposta |
| **Resultado esperado** | Content-Type JSON; campos obrigatórios presentes; `firstname`/`lastname` texto não vazio; `totalprice` número > 0; `depositpaid` booleano; datas no formato `AAAA-MM-DD`; check-out ≥ check-in; resposta aderente ao schema JSON |

## CT04 – Opcional: fluxo autenticado (atualizar e excluir)

| | |
|---|---|
| **Pré-condição** | Reserva criada no CT01; credencial de demonstração da API |
| **Passos** | 1. `POST /auth` · 2. `PATCH /booking/{id}` (valor + 50 e novas necessidades) · 3. `DELETE /booking/{id}` · 4. `GET /booking/{id}` |
| **Resultado esperado** | 1. Token gerado · 2. Status `200` com os novos valores · 3. Status `201` · 4. Status `404` |

---

## Critério de aprovação

A execução é considerada **aprovada** quando todas as asserções passam (0 falhas no resumo do Newman).

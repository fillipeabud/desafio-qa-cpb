# 5. Observações e melhorias

Resumo para a decisão de aceite:

| ID | Título | Tipo | Severidade | Frente | Teste automatizado |
|---|---|---|---|---|---|
| OBS-01 | Carrinho e checkout aceitam quantidade zero e negativa (total do pedido negativo) | Bug | **Crítica** | Carrinho / Compra | Sim (falha esperada) |
| OBS-02 | Produto inexistente quebra o carrinho e expõe página de debug do servidor | Bug | **Crítica** | Carrinho | Sim (falha esperada) |
| OBS-03 | API devolve dados pessoais de qualquer cliente só com o e-mail | Bug / Risco | **Crítica** | Conta | Sim (falha esperada) |
| OBS-04 | API responde HTTP 200 para erros, com Content-Type e formato inconsistentes | Bug | Alta | API | Sim (falha esperada) |
| OBS-05 | Cadastro aceita dados inválidos | Regra que falta | Alta | Conta | Sim (falha esperada) |
| OBS-06 | Quantidade decimal gera erro 500; quantidade sem limite superior | Bug | Média | Carrinho | Não (manual) |
| OBS-07 | Mensagens enganosas quando a senha está errada | Melhoria | Baixa | Conta | Não (manual) |
| OBS-08 | Indisponibilidade intermitente (HTTP 503) | Risco | Média | Ambiente | Tratado na automação |
| OBS-09 | Contrato do catálogo pouco útil para integração | Melhoria | Baixa | Catálogo | Não (manual) |
| OBS-10 | Busca não ignora espaços e não encontra por marca | Regra que falta | Baixa | Busca | Sim (falha esperada) |
| OBS-11 | Carrinho de visitante sem total geral | Melhoria | Baixa | Carrinho | Não (manual) |

**Recomendação:** não aceitar a entrega enquanto OBS-01, OBS-02 e OBS-03 estiverem abertas. OBS-04 e OBS-05 devem entrar na mesma rodada de correção, porque afetam qualquer integração e a qualidade da base de clientes.

Critério de severidade: **Crítica** = perda financeira, exposição de dados ou indisponibilidade de função principal; **Alta** = dado incorreto persistido ou integração comprometida; **Média** = erro com contorno; **Baixa** = experiência ou contrato.

---

## OBS-01 - Carrinho e checkout aceitam quantidade zero e negativa

- **Tipo:** Bug - **Severidade:** Crítica - **Frente:** Carrinho e compra
- **Passos para reproduzir:**
  1. Abrir um produto (`/product_details/{id}`).
  2. No campo **Quantity**, digitar `-3` e clicar em **Add to cart**.
  3. Abrir o carrinho.
  4. Entrar com uma conta, adicionar outro produto com quantidade 1 e ir para o checkout.
- **Resultado esperado:** a inclusão é recusada com mensagem; o carrinho não aceita quantidade menor que 1; o total do pedido nunca é negativo.
- **Resultado obtido:** a tela mostra "Added!". O carrinho exibe a linha com quantidade `-2` e total `Rs. -2000`; com quantidade `0`, total `Rs. 0`. No checkout, o **Total Amount fica negativo** (ex.: `Rs. -2378` com um item válido de `Rs. 400`), e o fluxo segue para o pagamento.
- **Impacto para o negócio:** um cliente pode fechar pedidos com valor negativo ou abater o valor de outros itens. Perda financeira direta e risco de fraude.
- **Sugestão de correção:** validar no servidor (`/add_to_cart`) que a quantidade é inteira e >= 1; recalcular e validar o total no checkout; no campo da tela, bloquear valores menores que 1 (hoje o `min="1"` do HTML não é aplicado porque o envio é feito por JavaScript).
- **Evidência:**
  - [Tela aceitando -3](../evidencias/OBS-tela-aceita-quantidade-negativa.jpg)
  - [Carrinho com quantidade 0 e -2](../evidencias/OBS-carrinho-quantidade-zero-e-negativa.jpg)
  - [Checkout com total negativo (execução automatizada)](../evidencias/OBS-checkout-total-negativo.png)
  - Requisição: `GET /add_to_cart/3?quantity=-2` -> `200 Added To Cart`
- **Testes:** `regressao/ui-carrinho` (quantidade 0 e -3) e `regressao/e2e-compra` (checkout com quantidade negativa).

## OBS-02 - Produto inexistente quebra o carrinho e expõe página de debug

- **Tipo:** Bug (funcional e segurança) - **Severidade:** Crítica - **Frente:** Carrinho
- **Passos para reproduzir:**
  1. Chamar `GET /add_to_cart/999999` (id que não existe no catálogo).
  2. Abrir `/view_cart`.
- **Resultado esperado:** a inclusão é recusada (ex.: 404) e o carrinho continua funcionando.
- **Resultado obtido:** a inclusão responde `200 Added To Cart`. Em seguida, `/view_cart` responde **HTTP 500** com a página de debug do Django (`DoesNotExist: Product matching query does not exist`). A página mostra versão do Django e do Python, caminhos internos do servidor, trecho do código-fonte (`views.py`, linha 92) e os **cookies da sessão** (`sessionid`, `csrftoken`).
- **Impacto para o negócio:** o cliente perde o carrinho inteiro até limpar os dados do navegador (é o "carrinho travado" citado nas regras do ambiente). A página de debug entrega a um atacante informação suficiente para planejar ataques. O mesmo acontece se um produto for desativado enquanto está no carrinho de alguém.
- **Sugestão de correção:** validar a existência do produto em `/add_to_cart`; em `/view_cart`, ignorar ou remover itens inexistentes; **desligar `DEBUG` em produção** e exibir uma página de erro genérica.
- **Evidência:** [Página de erro 500 com debug](../evidencias/OBS-carrinho-produto-inexistente-erro500-debug.jpg)
- **Teste:** `regressao/ui-carrinho` (produto inexistente).

## OBS-03 - API devolve dados pessoais só com o e-mail

- **Tipo:** Bug / Risco (LGPD) - **Severidade:** Crítica - **Frente:** API de conta
- **Passos para reproduzir:**
  1. Criar uma conta.
  2. Sem autenticação, chamar `GET /api/getUserDetailByEmail?email={email}`.
- **Resultado esperado:** a API exige autenticação e devolve dados apenas do próprio titular.
- **Resultado obtido:** qualquer pessoa obtém id, nome, endereço completo, cidade, estado, CEP, país, empresa e data de nascimento do cliente:
  ```json
  {"responseCode": 200, "user": {"id": 3301260, "name": "QA_Fillipe_...", "email": "qa_fillipe_...@example.com",
   "title": "Mr", "birth_day": "10", "birth_month": "May", "birth_year": "1990", "first_name": "QA_Teste",
   "last_name": "Explorar", "company": "QA Teste Ltda", "address1": "Rua Ficticia 1", "address2": "Bloco Teste",
   "country": "Canada", "state": "Estado Teste", "city": "Cidade Teste", "zipcode": "00000000"}}
  ```
  A mesma API também permite descobrir se um e-mail tem conta (enumeração de usuários).
- **Impacto para o negócio:** vazamento de dados pessoais de toda a base de clientes, com exposição legal (LGPD) e de imagem.
- **Sugestão de correção:** exigir autenticação (token de sessão) e devolver só os dados do usuário autenticado; se a API for interna, retirá-la da exposição pública.
- **Evidência:** requisição e resposta acima, registradas na exploração e reproduzidas a cada execução do teste.
- **Teste:** `regressao/api-conta` (dados pessoais sem autenticação).

## OBS-04 - API responde HTTP 200 para erros, com formato inconsistente

- **Tipo:** Bug (contrato) - **Severidade:** Alta - **Frente:** API
- **Passos para reproduzir:** chamar `POST /api/productsList`, `PUT /api/brandsList`, `POST /api/searchProduct` sem parâmetro ou `POST /api/verifyLogin` com usuário inexistente.
- **Resultado esperado:** o status HTTP corresponde ao erro (405, 400, 404) e o corpo é JSON com `Content-Type: application/json`, sempre no mesmo formato.
- **Resultado obtido:**

  | Requisição | HTTP | Corpo |
  |---|---|---|
  | `POST /api/productsList` | 200 | `{"responseCode": 405, "message": "This request method is not supported."}` |
  | `POST /api/searchProduct` sem parâmetro | 200 | `{"responseCode": 400, "message": "Bad request, search_product parameter is missing in POST request."}` |
  | `POST /api/verifyLogin` (usuário inexistente) | 200 | `{"responseCode": 404, "message": "User not found!"}` |
  | `POST /api/deleteAccount` | **405** | `{"detail": "Method \"POST\" not allowed."}` (outro formato) |
  | `GET /api/productsList` | 200 | JSON enviado como `Content-Type: text/html; charset=utf-8` |

- **Impacto para o negócio:** clientes da API, monitoramento e gateways tratam toda resposta como sucesso. Erros passam despercebidos, e cada integração precisa de tratamento especial.
- **Sugestão de correção:** devolver o status HTTP real, `Content-Type: application/json` e um único formato de erro em todos os endpoints.
- **Evidência:** tabela de requisições acima e execução do teste.
- **Testes:** `regressao/api-contrato` (status x corpo e Content-Type).

## OBS-05 - Cadastro aceita dados inválidos

- **Tipo:** Regra que falta - **Severidade:** Alta - **Frente:** API de conta
- **Passos para reproduzir:** chamar `POST /api/createAccount` com um dado inválido por vez (tabela abaixo) e consultar a conta criada.
- **Resultado esperado:** a API recusa com 400 e mensagem indicando o campo.
- **Resultado obtido:** todas as contas foram criadas (`responseCode 201`) e persistidas como enviadas:

  | Entrada | Valor persistido |
  |---|---|
  | E-mail sem `@` | `qa_fillipe_..._semarroba` |
  | Senha vazia ou com 1 caractere | aceita |
  | Nome vazio | `""` |
  | 31 de fevereiro | `31/February/1990` |
  | Ano de nascimento 2999 | `10/May/2999` |
  | Título fora da lista | `XYZ` |
  | País fora da lista | `Brasil` |
  | Telefone com letras | `abcde` |
  | HTML no primeiro nome | `<b>QA_xss</b>` (salvo sem tratamento) |

- **Impacto para o negócio:** contas que não conseguem receber e-mail, contas sem senha, endereços inválidos para entrega e HTML armazenado que pode virar XSS em telas administrativas.
- **Sugestão de correção:** validação no servidor por campo (formato de e-mail, senha mínima, data válida e no passado, listas fechadas de título e país, telefone numérico) e sanitização de texto.
- **Evidência:** tabela acima (execução registrada na exploração, todas as contas apagadas em seguida) e execução do teste.
- **Teste:** `regressao/api-conta` (validação de cadastro, 7 casos data-driven).

## OBS-06 - Quantidade decimal gera erro 500; quantidade sem limite

- **Tipo:** Bug - **Severidade:** Média - **Frente:** Carrinho
- **Passos para reproduzir:** `GET /add_to_cart/4?quantity=2.5` e `GET /add_to_cart/6?quantity=99999999`.
- **Resultado esperado:** quantidade decimal recusada com mensagem; quantidade acima do limite (ou do estoque) recusada.
- **Resultado obtido:** decimal -> **HTTP 500** (página de erro). 99.999.999 unidades -> aceito, com total da linha de `Rs. 39.999.999.600`.
- **Impacto para o negócio:** erro não tratado para o cliente; pedidos impossíveis de atender.
- **Sugestão de correção:** validar a quantidade como inteiro e aplicar limite por item e estoque.
- **Evidência:** requisições acima (exploração).

## OBS-07 - Mensagens enganosas quando a senha está errada

- **Tipo:** Melhoria - **Severidade:** Baixa - **Frente:** API de conta
- **Passos para reproduzir:** chamar `PUT /api/updateAccount` ou `DELETE /api/deleteAccount` com e-mail existente e senha errada.
- **Resultado esperado:** mensagem de credencial inválida (ex.: 401 "Invalid credentials").
- **Resultado obtido:** `{"responseCode": 404, "message": "Account not found!"}` para uma conta que existe.
- **Impacto para o negócio:** suporte e integradores investigam o problema errado.
- **Sugestão de correção:** mensagem única de credencial inválida, sem revelar se o e-mail existe.
- **Evidência:** requisição e resposta acima (exploração).

## OBS-08 - Indisponibilidade intermitente (HTTP 503)

- **Tipo:** Risco - **Severidade:** Média - **Frente:** Ambiente
- **Descrição:** durante as execuções, páginas e APIs responderam `503 Service Unavailable` de forma aleatória (ex.: `/product_details/30`, `/product_details/31`, `POST /api/createAccount`). A mesma requisição funciona segundos depois.
- **Resultado esperado:** disponibilidade estável no ambiente de aceite.
- **Impacto para o negócio:** em produção, cliente sem acesso à loja; no aceite, testes instáveis que escondem defeitos reais.
- **Sugestão:** confirmar com o fornecedor se é limitação do ambiente compartilhado; definir uma meta de disponibilidade para o aceite.
- **Tratamento na automação:** nova tentativa apenas quando o status é 503, com registro no log. Qualquer outro status falha normalmente (ver `DECISOES.md`).
- **Evidência:** reproduzível. Quando ocorre, o log do Cypress registra "503 do ambiente em ... - nova tentativa". Observado em 5 testes na primeira execução completa (`cy.visit() failed ... 503: Service Unavailable`).

## OBS-09 - Contrato do catálogo pouco útil para integração

- **Tipo:** Melhoria - **Severidade:** Baixa - **Frente:** Catálogo
- **Observado:** `brandsList` devolve 34 itens (um por produto) para 8 marcas distintas; `price` vem como texto (`"Rs. 500"`), e não como número e moeda separados.
- **Impacto para o negócio:** cada integração precisa remover duplicadas e converter preço, o que abre espaço para erro de arredondamento e de moeda.
- **Sugestão:** `brandsList` com marcas únicas (e opcionalmente a contagem); `price` como número e `currency` como campo separado.
- **Evidência:** `GET /api/brandsList` e `GET /api/productsList`.

## OBS-10 - Busca não ignora espaços e não encontra por marca

- **Tipo:** Regra que falta - **Severidade:** Baixa - **Frente:** Busca
- **Passos:** buscar `top` e `  top  ` (com espaços); buscar `Polo`.
- **Resultado esperado:** espaços nas pontas ignorados; busca por marca retornando os produtos da marca.
- **Resultado obtido:** `top` -> 14 produtos; `  top  ` -> **0** na execução automatizada (7 na exploração, com um espaço de cada lado). `Polo` -> 1 produto, embora a marca tenha 6. Tela e API se comportam igual.
- **Impacto para o negócio:** cliente não encontra o produto e desiste da compra.
- **Sugestão:** aplicar `trim` no termo e incluir marca e categoria na busca.
- **Teste:** `regressao/api-contrato` (busca com espaços).

## OBS-11 - Carrinho de visitante sem total geral

- **Tipo:** Melhoria - **Severidade:** Baixa - **Frente:** Carrinho
- **Observado:** o carrinho mostra só o total por linha. O total do pedido aparece apenas no checkout, que exige login.
- **Impacto para o negócio:** o visitante não sabe quanto vai pagar antes de criar conta, o que tende a aumentar o abandono.
- **Sugestão:** exibir subtotal no carrinho.
- **Evidência:** [carrinho sem total geral](../evidencias/OBS-carrinho-quantidade-zero-e-negativa.jpg)

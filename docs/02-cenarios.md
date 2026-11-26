# 2. Cenários de teste

Legenda:
- **Auto**: automatizado (caminho do arquivo em `cypress/e2e/`)
- **Manual**: executado manualmente durante a exploração ou mantido como roteiro manual
- **Resultado**: Passa, ou Falha com a observação que explica o defeito

## Frente 1 - Carrinho de visitante

**Técnicas:** partição de equivalência e valor limite na quantidade (inválidos: decimal, 0, negativos; válidos: 1, 2, 10) e transição de estado do carrinho (vazio -> com itens -> vazio).

| ID | Cenário | Técnica | Tipo | Execução | Resultado |
|---|---|---|---|---|---|
| CAR-01 | Produto sorteado da API entra no carrinho com nome e preço da API | Partição (válido) | UI | Auto - `smoke/ui-carrinho` | Passa |
| CAR-02 | Quantidade 1, 2 e 10: total da linha = preço x quantidade (data-driven) | Valor limite + partição | UI | Auto - `regressao/ui-carrinho` | Passa |
| CAR-03 | Mesmo produto adicionado duas vezes soma as quantidades em uma linha | Transição de estado | UI | Auto - `regressao/ui-carrinho` | Passa |
| CAR-04 | Remover itens um a um até o carrinho ficar vazio, e a remoção persiste após recarregar | Transição de estado | UI | Auto - `regressao/ui-carrinho` | Passa |
| CAR-05 | Novo visitante (outra sessão) começa com o carrinho vazio | Partição | UI | Auto - `regressao/ui-carrinho` | Passa |
| CAR-06 | Quantidade 0 é recusada | Valor limite (mín - 1) | UI | Auto - `regressao/ui-carrinho` | Falha (OBS-01) |
| CAR-07 | Quantidade negativa é recusada | Partição (inválido) | UI | Auto - `regressao/ui-carrinho` | Falha (OBS-01) |
| CAR-08 | Produto inexistente não quebra o carrinho | Partição (inválido) | UI/HTTP | Auto - `regressao/ui-carrinho` | Falha (OBS-02) |
| CAR-09 | Quantidade decimal (2.5) é recusada com mensagem | Partição (inválido) | HTTP | Manual | Falha (OBS-06) |
| CAR-10 | Quantidade muito alta (99.999.999) | Valor limite (máx) | HTTP | Manual | Falha (OBS-06) |
| CAR-11 | Total geral do carrinho de visitante | - | UI | Manual | Melhoria OBS-11 |
| CAR-12 | Carrinho de visitante preservado após login | Transição de estado | UI | Manual - depende da pergunta 2 ao PO | - |

## Frente 2 - Catálogo e busca

**Técnicas:** comparação tela x API (oráculo = API) e partição de equivalência nos termos de busca (comum, maiúsculas, com e sem hífen, marca, sem resultado, com espaços).

| ID | Cenário | Técnica | Tipo | Execução | Resultado |
|---|---|---|---|---|---|
| CAT-01 | Lista da tela = lista da API (ids, nomes, preços) | Comparação tela x API | UI+API | Auto - `regressao/ui-catalogo-busca` | Passa |
| CAT-02 | Contagem por marca da tela = API | Comparação tela x API | UI+API | Auto - `regressao/ui-catalogo-busca` | Passa |
| CAT-03 | Detalhe do produto mostra nome, preço e marca da API | Comparação tela x API | UI+API | Auto - `regressao/ui-catalogo-busca` | Passa |
| CAT-04 | Busca tela = busca API para 6 termos (data-driven) | Partição de equivalência | UI+API | Auto - `regressao/ui-catalogo-busca` | Passa |
| CAT-05 | Estrutura de `productsList` (tipos, campos, ids únicos) | Validação de contrato | API | Auto - `regressao/api-contrato` | Passa |
| CAT-06 | Toda marca de produto existe em `brandsList` | Validação de contrato | API | Auto - `regressao/api-contrato` | Passa |
| CAT-07 | Todo resultado da busca contém o termo | Validação de contrato | API | Auto - `regressao/api-contrato` | Passa |
| CAT-08 | Busca sem parâmetro informa erro 400 | Partição (inválido) | API | Auto - `regressao/api-contrato` | Passa |
| CAT-09 | Busca ignora espaços no início e no fim | Partição | API | Auto - `regressao/api-contrato` | Falha (OBS-10) |
| CAT-10 | Busca por nome de marca retorna os produtos da marca | Partição | API | Manual | Falha (OBS-10) |
| CAT-11 | `brandsList` sem repetição; preço numérico | Contrato | API | Manual | Melhoria OBS-09 |

## Frente 3 - API de conta

**Técnicas:** transição de estado da conta (inexistente -> criada -> atualizada -> apagada), tabela de decisão nas validações do cadastro (campo x valor inválido -> recusa esperada) e tabela de decisão de métodos (endpoint x método -> 405).

| ID | Cenário | Técnica | Tipo | Execução | Resultado |
|---|---|---|---|---|---|
| CON-01 | Ciclo completo: criar -> consultar -> entrar -> atualizar -> consultar -> apagar -> não encontrada | Transição de estado | API | Auto - `regressao/api-conta` | Passa |
| CON-02 | E-mail duplicado é recusado | Partição | API | Auto - `regressao/api-conta` | Passa |
| CON-03 | Senha errada não autentica, não atualiza e não apaga | Tabela de decisão | API | Auto - `regressao/api-conta` | Passa |
| CON-04 | Todos os países do formulário são aceitos e persistidos (data-driven, 7 países) | Partição | API | Auto - `regressao/api-conta` | Passa |
| CON-05 | Consulta da conta nunca devolve a senha | Segurança | API | Auto - `regressao/api-conta` | Passa |
| CON-06 | Dados pessoais não são devolvidos sem autenticação | Segurança / LGPD | API | Auto - `regressao/api-conta` | Falha (OBS-03) |
| CON-07 | Cadastro recusa 7 entradas inválidas (data-driven) | Tabela de decisão | API | Auto - `regressao/api-conta` | Falha (OBS-05) |
| CON-08 | Telefone com letras e HTML no nome são recusados | Tabela de decisão | API | Manual | Falha (OBS-05) |
| CON-09 | Mensagem coerente para senha errada em atualizar e apagar | - | API | Manual | Falha (OBS-07) |
| CON-10 | Métodos indevidos recusados com 405 e mensagem padrão (data-driven, 7 combinações) | Tabela de decisão | API | Auto - `regressao/api-contrato` | Passa |
| CON-11 | Status HTTP igual ao `responseCode` do corpo | Contrato | API | Auto - `regressao/api-contrato` | Falha (OBS-04) |
| CON-12 | Respostas com `Content-Type: application/json` | Contrato | API | Auto - `regressao/api-contrato` | Falha (OBS-04) |
| CON-13 | Formato de erro único (POST em `deleteAccount` devolve outro formato) | Contrato | API | Manual | Falha (OBS-04) |

## Frente 4 - Compra de ponta a ponta

**Técnica:** cenário de ponta a ponta baseado no fluxo principal, com dados criados pela API e conferência cruzada (cadastro da API x endereço do checkout; preços da API x total do pedido).

| ID | Cenário | Técnica | Tipo | Execução | Resultado |
|---|---|---|---|---|---|
| E2E-01 | Conta criada pela API -> login pela tela -> 2 produtos com quantidades variadas -> endereço e total conferidos -> pagamento -> pedido confirmado -> carrinho vazio | Fluxo ponta a ponta | UI+API | Auto - `regressao/e2e-compra` | Passa |
| E2E-02 | Checkout não aceita pedido com item de quantidade negativa | Partição (inválido) | UI+API | Auto - `regressao/e2e-compra` | Falha (OBS-01) |
| E2E-03 | Download da fatura após a compra | - | UI | Manual | - |
| E2E-04 | Pagamento com cartão vencido ou recusado | Partição | UI | Manual - depende da pergunta 9 ao PO | - |

## Smoke x regressão

- **Smoke** (`cypress/e2e/smoke`, cerca de 10 segundos): API de catálogo, ciclo mínimo de conta e inclusão no carrinho. Responde à pergunta "o módulo está de pé?".
- **Regressão** (`cypress/e2e/regressao`): todo o resto, incluindo as falhas esperadas.

## Por que alguns cenários ficaram manuais

- **Defeito já demonstrado por outro teste automatizado da mesma causa** (CAR-09, CAR-10, CON-08): automatizar mais uma variação não traz informação nova até a correção.
- **Dependem de regra ainda não definida** (CAR-12, E2E-04): o resultado esperado depende da resposta do PO.
- **Melhorias de contrato** (CAT-11, CAR-11): não são defeito; ficam registradas para discussão com o fornecedor.

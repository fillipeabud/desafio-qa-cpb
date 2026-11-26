# 1. Planejamento, riscos e dúvidas de negócio

## Contexto

O fornecedor vai entregar um módulo de loja virtual. A pergunta que este trabalho responde é: **o módulo pode ser aceito? Se não, o que volta para correção?**

Não existe documento de requisitos. A lista de casos de teste e a lista de APIs do site foram usadas como referência do que existe, não como definição do que é correto. Onde faltou regra, adotei uma premissa (seção 4) e registrei a pergunta que levaria ao PO (seção 3).

## 2. Riscos por frente

### Como ordenei

A ordem segue o tamanho do prejuízo se o problema chegar à produção:

1. **Dinheiro**: o cliente paga um valor errado ou a loja perde receita.
2. **Dado pessoal e segurança**: exposição de dados de clientes (LGPD) e de informação interna do servidor.
3. **Integridade do pedido e do cadastro**: dado errado que gera retrabalho, devolução ou atendimento.
4. **Consistência e experiência**: tela e API contando histórias diferentes, mensagens confusas.

Por esse critério, as frentes ficaram nesta ordem: **compra de ponta a ponta -> carrinho -> API de conta -> catálogo e busca**. A compra vem primeiro porque concentra o risco financeiro. O carrinho vem logo depois porque alimenta o valor da compra.

### Frente 4 - Compra de ponta a ponta

| # | Risco | Por que nesta posição |
|---|---|---|
| 1 | Pedido fechado com total errado (itens com quantidade inválida entram no cálculo) | Impacto financeiro direto. **Confirmado: total negativo aceito no checkout (OBS-01).** |
| 2 | Endereço de entrega diferente do cadastrado | Produto enviado para o lugar errado, custo de reenvio. Testado e correto. |
| 3 | Pedido confirmado sem o carrinho ser esvaziado (compra duplicada) | Cobrança em dobro e atendimento. Testado e correto. |
| 4 | Pagamento aceito com dados de cartão inválidos | Depende do gateway real; no módulo entregue não há validação visível |

### Frente 1 - Carrinho de visitante

| # | Risco | Por que nesta posição |
|---|---|---|
| 1 | Quantidade zero, negativa ou absurda aceita | Alimenta o checkout com valores errados. **Confirmado (OBS-01, OBS-06).** |
| 2 | Produto inválido quebrando o carrinho | O cliente perde o carrinho inteiro, e a página de erro expõe dados do servidor. **Confirmado (OBS-02).** |
| 3 | Total da linha diferente de preço x quantidade | Divergência de valor. Testado e correto. |
| 4 | Remoção que some da tela mas continua no servidor | Item fantasma no pedido. Testado e correto. |
| 5 | Carrinho vazando entre visitantes | Privacidade e pedido errado. Testado e correto. |

### Frente 3 - API de conta

| # | Risco | Por que nesta posição |
|---|---|---|
| 1 | Dados pessoais devolvidos sem autenticação | LGPD: nome, endereço e data de nascimento de qualquer cliente a partir do e-mail. **Confirmado (OBS-03).** |
| 2 | Cadastro aceitando dado inválido | Conta sem senha, e-mail inválido, data inexistente. **Confirmado (OBS-05).** |
| 3 | Senha errada conseguindo alterar ou apagar a conta | Sequestro ou perda de conta. Testado e correto: a API recusa. |
| 4 | Conta apagada continuando acessível | Testado e correto. |
| 5 | Contrato inconsistente (HTTP 200 com erro no corpo) | Quem integra com a API não consegue tratar erros pelo status. **Confirmado (OBS-04).** |

### Frente 2 - Catálogo e busca

| # | Risco | Por que nesta posição |
|---|---|---|
| 1 | Preço da tela diferente do preço da API | Cliente vê um valor e paga outro. Testado: **iguais**. |
| 2 | Produto que aparece em um canal e não no outro | Testado: **iguais** (lista, detalhe, marcas e busca). |
| 3 | Busca com regras pouco intuitivas | Espaços não são ignorados e marca não é pesquisável (OBS-10). Afeta conversão, não o valor. |
| 4 | Contrato da API pouco útil para integração | Preço como texto, marcas repetidas (OBS-09). |

## 3. Perguntas ao PO / dev

| # | Pergunta | Como a resposta muda o teste |
|---|---|---|
| 1 | Qual é a quantidade mínima e máxima por item? Existe controle de estoque? | Hoje assumi mínimo 1 e não testei limite superior como defeito. Com um máximo definido, entra um teste de valor limite (máx e máx+1). Com estoque, entram cenários de esgotado. |
| 2 | O carrinho de visitante deve ser mantido quando ele faz login? | Se sim, entra o cenário "visitante adiciona -> entra -> carrinho preservado". Hoje está como manual. |
| 3 | `getUserDetailByEmail` é para uso interno? Quem pode chamá-la? | Se for interna, o teste passa a exigir autenticação (401/403 sem token). Se for pública, o teste passa a exigir que só dados não sensíveis sejam devolvidos. |
| 4 | A API deve seguir o status HTTP real (400, 404, 405) ou o padrão é sempre 200 com `responseCode` no corpo? | Se o padrão 200 for intencional, OBS-04 vira melhoria e o teste de status sai da lista de falhas esperadas. |
| 5 | Quais campos do cadastro são obrigatórios e qual o formato de cada um (e-mail, telefone, CEP, data)? | Define a tabela de decisão da validação. Hoje usei o mínimo razoável (OBS-05). |
| 6 | A lista de países e títulos do formulário é a lista fechada aceita? | Se sim, valor fora da lista é defeito. Se não, sai da tabela. |
| 7 | A busca deve considerar marca e ignorar espaços e acentos? | Muda o resultado esperado dos testes data-driven da busca. |
| 8 | O que deve acontecer quando um produto é desativado e já está em carrinhos? | Define o comportamento esperado de OBS-02 (remover em silêncio, avisar ou bloquear). |
| 9 | O pagamento no módulo é simulado ou integra com gateway? | Se integrar, entram os cenários de cartão recusado, expirado e timeout. |
| 10 | O ambiente de aceite terá a mesma disponibilidade da produção? | Os 503 intermitentes (OBS-08) seriam aceitáveis só em homologação. Isso define se a instabilidade é defeito ou limitação do ambiente. |

## 4. Premissas adotadas

1. **Quantidade válida é inteira e >= 1.** Zero, negativo e decimal devem ser recusados.
2. **O total de um pedido nunca pode ser menor que zero**, nem menor que a soma dos itens válidos.
3. **Produto inexistente não pode quebrar o carrinho.** O sistema deve recusar a inclusão ou ignorar o item.
4. **Dado pessoal não é devolvido sem autenticação.** Na falta de regra, vale a LGPD.
5. **Status HTTP e `responseCode` devem ser iguais.** É o padrão REST e o que um integrador espera.
6. **O cadastro valida o mínimo:** e-mail com formato válido, senha não vazia, nome não vazio, data de nascimento existente e no passado, e título e país dentro da lista oferecida na tela.
7. **Tela e API devem mostrar os mesmos produtos, nomes e preços.** Diferenças só de espaçamento no HTML foram normalizadas antes de comparar, porque não aparecem para o cliente.
8. **A fonte da verdade do catálogo é a API.** Os valores esperados nos testes de tela vêm dela.
9. **Indisponibilidade 503 é do ambiente compartilhado,** não do módulo. Está tratada na automação e registrada como risco (OBS-08).

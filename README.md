# Desafio prático QA - Loja virtual

Avaliação de um módulo de loja virtual antes do aceite da entrega do fornecedor, em quatro frentes: **carrinho de visitante, catálogo e busca, API de conta e compra de ponta a ponta**.

Sistema avaliado: [automationexercise.com](https://automationexercise.com/) - [lista de APIs](https://automationexercise.com/api_list)

## Resumo do diagnóstico

**A entrega não deve ser aceita como está.** Três defeitos críticos: pedido com **total negativo** no checkout (OBS-01), carrinho que **quebra e expõe a página de debug do servidor** (OBS-02) e API que **devolve dados pessoais de qualquer cliente só com o e-mail** (OBS-03). Catálogo e busca estão consistentes entre tela e API. Detalhes em [`docs/03-observacoes.md`](docs/03-observacoes.md).

## Onde está cada entrega

| Entrega | Local |
|---|---|
| 1. Planejamento, riscos, perguntas ao PO e premissas | [`docs/01-planejamento.md`](docs/01-planejamento.md) |
| 2. Cenários de teste, técnicas e o que foi automatizado | [`docs/02-cenarios.md`](docs/02-cenarios.md) |
| 3. Automação Cypress | [`cypress/`](cypress/) |
| 4. Testes de API | [`cypress/e2e/regressao/api-*.cy.js`](cypress/e2e/regressao/) e [`cypress/e2e/smoke/api-saude.cy.js`](cypress/e2e/smoke/api-saude.cy.js) |
| 5. Observações e melhorias | [`docs/03-observacoes.md`](docs/03-observacoes.md) + [`evidencias/`](evidencias/) |
| 6. Decisões e reaproveitamento | [`DECISOES.md`](DECISOES.md) |

## Como rodar do zero

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18 ou superior
- [Git](https://git-scm.com/)

### Instalação
```bash
git clone https://github.com/fillipeabud/desafio-qa-cpb.git
cd desafio-qa-cpb
npm install
npx cypress install
```

`npx cypress install` garante o executável do Cypress nas versões do npm que não rodam scripts de instalação automaticamente.

> **Windows:** se o PowerShell bloquear o `npm` por política de execução, use `npm.cmd` e `npx.cmd` nos comandos.

### Execução

| Comando | O que roda | Tempo aproximado |
|---|---|---|
| `npm run test:smoke` | Testes rápidos: o módulo está de pé? | 10 s |
| `npm run test:regressao` | Suíte completa, **incluindo** as falhas esperadas | 6 min |
| `npm run test:aceite` | Tudo, **pulando** as falhas esperadas (critério de aceite) | 5 min |
| `npm test` | Tudo | 6 min |
| `npm run cy:open` | Cypress no modo interativo | - |
| `npm run test:unit` | Testes unitários dos geradores de dados (não acessa o site) | 1 s |

Não há credenciais no repositório: toda conta usada é criada pela própria execução e apagada ao final.

### Para apontar para outro ambiente
```bash
CYPRESS_BASE_URL=https://outro-ambiente CYPRESS_API_URL=https://outro-ambiente/api npm test
```

## Resultado esperado hoje

Os testes que provam defeitos aparecem com o prefixo **`[FALHA ESPERADA - OBS-xx]`** e **falham de propósito** até o fornecedor corrigir. Eles afirmam o comportamento correto: quando o defeito for corrigido, passam e o prefixo é removido.

| Spec | Testes | Passam | Falhas esperadas |
|---|---|---|---|
| `smoke/api-saude` | 2 | 2 | 0 |
| `smoke/ui-carrinho` | 1 | 1 | 0 |
| `regressao/ui-carrinho` | 9 | 6 | 3 (OBS-01, OBS-02) |
| `regressao/ui-catalogo-busca` | 9 | 9 | 0 |
| `regressao/api-contrato` | 14 | 11 | 3 (OBS-04, OBS-10) |
| `regressao/api-conta` | 19 | 11 | 8 (OBS-03, OBS-05) |
| `regressao/e2e-compra` | 2 | 1 | 1 (OBS-01) |

Com `npm run test:aceite`, as falhas esperadas são puladas e a suíte fica verde: qualquer falha nesse modo é uma **regressão nova**.

## Requisitos da automação

| Requisito | Como foi atendido |
|---|---|
| Page Object Model | `cypress/pages/` (produtos, detalhe, carrinho, login, checkout, pagamento) |
| Dados dinâmicos, nada fixo | Produtos, IDs e preços obtidos da API em cada teste; contas geradas por execução (`support/geradores.js`) |
| Independência, sem espera fixa, sessão própria | `testIsolation`; sincronização por `cy.intercept` e asserções com retentativa; nenhum `cy.wait(ms)` |
| Data-driven | Quantidades do carrinho, termos de busca, países, entradas inválidas do cadastro e métodos HTTP indevidos |
| Limpeza mesmo com falha | Conta registrada antes de ser criada e apagada no `afterEach` global (`support/limpeza.js`) |
| Smoke x regressão | Pastas `cypress/e2e/smoke` e `cypress/e2e/regressao`, com scripts separados |
| Teste que falha por defeito | Prefixo `[FALHA ESPERADA - OBS-xx]` (`support/falhaEsperada.js`) |
| Sem credenciais | Nenhuma senha ou token no repositório |

## Uso de IA

Usei IA (Claude) como apoio ao longo do desafio: na exploração do site e da API, na escrita da automação e na redação dos documentos. Eu conduzi o trabalho: defini o que fazer em cada etapa, executei os testes na minha máquina, revisei cada entrega, pedi correções e aprovei as decisões de priorização e de aceite. O detalhamento (etapas, o que a IA errou e como corrigi) está na resposta ao item 7, enviada no e-mail de entrega.

## Estrutura

```
cypress/
  e2e/smoke/       testes rápidos
  e2e/regressao/   suíte completa (ui-*, api-*, e2e-*)
  pages/           Page Objects
  support/         comandos, utilitários, geradores, limpeza e falha esperada
docs/              planejamento, cenários e observações
evidencias/        prints das observações
tests/             testes unitários dos geradores
.github/workflows/ pipeline de exemplo
DECISOES.md        decisões, isolamento de dados e pipeline
```

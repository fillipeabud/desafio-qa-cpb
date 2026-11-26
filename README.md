# Desafio prático QA – Loja virtual

Avaliação de um módulo de loja virtual antes do aceite da entrega do fornecedor: **carrinho de visitante, catálogo e busca, API de conta e compra de ponta a ponta**.

Sistema avaliado: [automationexercise.com](https://www.automationexercise.com/) · [lista de APIs](https://automationexercise.com/api_list)

> 🚧 Em andamento. Este README será completado ao longo do desafio.

## Onde está cada entrega

| Entrega | Local |
|---|---|
| 1. Planejamento, riscos, dúvidas e premissas | `docs/01-planejamento.md` |
| 2. Cenários de teste | `docs/02-cenarios.md` |
| 3. Automação Cypress | `cypress/` |
| 4. Testes de API | `cypress/e2e/**/api-*.cy.js` |
| 5. Observações e melhorias | `docs/observacoes/` + `evidencias/` |
| 6. Decisões | `DECISOES.md` |

## Como rodar do zero

### Pré-requisitos
- [Node.js](https://nodejs.org/) 18 ou superior
- [Git](https://git-scm.com/)

### Instalação
```bash
git clone https://github.com/fillipeabud/desafio-qa-cpb.git
cd desafio-qa-cpb
npm install
npx cypress install   # garante o executável do Cypress, caso o npm não rode o postinstall
```

> **Windows:** se o PowerShell bloquear o `npm` por política de execução, use `npm.cmd` e `npx.cmd`.

### Execução

| Comando | O que roda |
|---|---|
| `npm run cy:open` | Cypress no modo interativo |
| `npm run test:smoke` | Testes rápidos (`cypress/e2e/smoke`) |
| `npm run test:regressao` | Suíte completa de regressão (`cypress/e2e/regressao`) |
| `npm test` | Tudo |
| `npm run test:unit` | Testes unitários dos geradores de dados (não acessa o site) |

Não há credenciais no repositório: toda conta usada nos testes é criada pela própria execução e apagada ao final.

## Dados e isolamento
- Cada execução gera contas únicas: nome com prefixo `QA_Fillipe_` e e-mail `qa_fillipe_<id>@example.com` (`cypress/support/geradores.js`).
- Toda conta é registrada **antes** de ser criada, e um `afterEach` apaga todas, **mesmo quando o teste falha** (`cypress/support/limpeza.js`).
- Cada teste roda com sessão própria (`testIsolation`), sem depender de outro.
- Nenhum ID de produto ou valor esperado é fixo: tudo é obtido da API durante o teste.
- Domínios de anúncios são bloqueados (`blockHosts`) para reduzir instabilidade em um site de terceiros.

## Estrutura
```
cypress/
  e2e/smoke/       testes rápidos
  e2e/regressao/   suíte completa
  pages/           Page Objects
  support/         comandos, geradores de dados e limpeza
docs/              planejamento, cenários e observações
evidencias/        prints, vídeos e requisições
tests/             testes unitários dos geradores
```

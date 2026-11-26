# Decisões e reaproveitamento

## 1. O que priorizei e por quê

Priorizei pelo **prejuízo se o problema chegar à produção** (critério detalhado em `docs/01-planejamento.md`):

1. **Compra de ponta a ponta e carrinho**: é onde está o dinheiro. O teste E2E cobre o caminho feliz completo (conta pela API, login, compra, endereço e total conferidos, pagamento, carrinho vazio no final). Os testes de carrinho cobrem quantidade, total, remoção e sessão. Foi assim que apareceu o defeito mais grave: **pedido com total negativo** (OBS-01).
2. **Dado pessoal e contrato da API de conta**: ciclo de vida completo e segurança (senha errada, conta apagada, senha nunca devolvida), além da validação do cadastro. Daqui saíram a exposição de dados (OBS-03) e o cadastro sem validação (OBS-05).
3. **Catálogo e busca**: comparação tela x API usando a API como oráculo. Aqui o resultado foi positivo: tela e API são consistentes. Os achados são de regra de negócio e contrato (OBS-09, OBS-10).

Na automação, priorizei os cenários que:
- **protegem o valor do pedido** (total = preço x quantidade, soma no checkout);
- **provam um defeito com teste reproduzível** (falhas esperadas), para o fornecedor validar a correção rodando o mesmo teste;
- **são baratos de manter**: API para preparar dados, tela só onde a experiência do cliente importa.

### O que ficou de fora e por quê

| Fora | Motivo |
|---|---|
| Outras funcionalidades do site (contato, inscrição em newsletter, avaliações, categorias, vídeos) | Fora do escopo das 4 frentes pedidas |
| Variações extras de defeitos já provados (decimal, telefone com letras, HTML no nome) | Mesma causa de um teste automatizado; ficaram documentadas como manuais |
| Carrinho de visitante preservado após login; cartão recusado | O resultado esperado depende de regra ainda não definida (perguntas 2 e 9 ao PO) |
| Download da fatura | Baixo risco para o aceite; roteiro manual |
| Testes de carga e de segurança aprofundados (injeção, força bruta) | Ambiente compartilhado de terceiros: carga e ataque afetariam outras pessoas |
| Responsividade e acessibilidade | Fora das 4 frentes; recomendaria uma rodada dedicada antes da publicação |
| Navegadores além do Electron/Chrome | O risco principal está nas regras do servidor, não na renderização |

## 2. Dados e isolamento em um ambiente compartilhado

| Problema | Decisão |
|---|---|
| Outras pessoas usam o mesmo ambiente ao mesmo tempo | Cada execução gera contas únicas: nome `QA_Fillipe_<id>` e e-mail `qa_fillipe_<id>@example.com`, com id = timestamp + contador + sufixo aleatório (sem colisão nem dentro da mesma execução, nem entre máquinas) |
| Não apagar contas de terceiros | O teste só apaga contas que ele mesmo registrou. A exclusão usa e-mail **e senha** gerados na própria execução |
| Limpeza mesmo quando o teste falha | A conta é registrada **antes** de ser criada (`support/limpeza.js`). Um `afterEach` global apaga todas as contas registradas, passe ou falhe o teste |
| Testes independentes | `testIsolation` ligado: cada teste começa sem cookies, sem storage e com carrinho vazio. Nenhum teste depende de dado criado por outro |
| Nenhum valor fixo | IDs, nomes e preços de produto vêm da API a cada execução (`apiSortearProdutos`). Os produtos são sorteados, o que varia a cobertura entre execuções. O resultado esperado da busca vem da própria API de busca |
| Site com anúncios e scripts de terceiros | Domínios de anúncio bloqueados (`blockHosts`) e erros de script de terceiros ignorados, para não derrubar os testes |
| Indisponibilidade intermitente (503) | Nova tentativa **somente** para 503, no máximo 3 vezes, sem espera fixa e com registro no log. Qualquer outro status (500, 404, 200 com erro) chega ao teste e falha normalmente: defeito do sistema não é mascarado |

**Limitações conhecidas:**
- Se o processo do Cypress for interrompido (máquina desligada, pipeline cancelado), o `afterEach` não roda. A API não tem endpoint para listar contas, então não há como fazer uma varredura de contas órfãs por prefixo. Por isso, sugiro ao fornecedor um endpoint administrativo de limpeza no ambiente de aceite.
- Mensagens de retorno da API (`User created!`, `Account deleted!`) estão fixas nos testes de contrato. Elas fazem parte do contrato documentado na lista de APIs, e não são dado de negócio.

## 3. Como organizar esta automação para outras telas e várias equipes

**Estrutura atual (pensada para crescer):**

```
cypress/
  pages/      um Page Object por tela, sem asserções de regra de negócio
  support/
    commands.js      chamadas de API e navegação resilientes (reutilizáveis)
    geradores.js     dados de teste
    limpeza.js       registro e limpeza de dados criados
    falhaEsperada.js marcação de defeitos conhecidos
  e2e/
    smoke/      rápido, roda em todo deploy
    regressao/  completo, separado por frente (ui-*, api-*, e2e-*)
```

**Para várias equipes:**

1. **Pacote compartilhado**: `support/` (comandos de API, geradores, limpeza, tratamento de 503, falha esperada) vira um pacote npm interno versionado, por exemplo `@cpb/qa-core`. Cada equipe instala o pacote e escreve só os seus Page Objects e specs.
2. **Page Objects por domínio**: uma pasta por módulo (`loja/`, `inscricoes/`, `atletas/`), cada uma com dono definido. Componentes comuns (menu, login, modais) ficam no pacote compartilhado.
3. **Clientes de API tipados por domínio** (`api/conta.js`, `api/catalogo.js`): a tela usa a API para preparar dados. Quando o contrato muda, a correção é feita em um lugar só.
4. **Configuração por ambiente** (`CYPRESS_BASE_URL`, `CYPRESS_API_URL`): o mesmo código roda em desenvolvimento, homologação e aceite do fornecedor.
5. **Convenções escritas**: nomes de teste no formato "comportamento esperado"; prefixo `[FALHA ESPERADA - OBS-xx]` ligado à observação; dados sempre com prefixo de equipe (`QA_<equipe>_`).
6. **Repositório modelo**: um template com essa estrutura, README e pipeline prontos, para uma nova equipe começar em minutos.

## 4. Como esses testes entram em uma pipeline

Há um exemplo em `.github/workflows/testes.yml` (smoke e, se passar, a suíte de aceite).

**Por que, neste repositório, ela roda só manualmente:** na primeira execução automática no GitHub Actions, o smoke passou, mas o job de regressão, executado em outra máquina do GitHub, recebeu uma página HTML no lugar do JSON em todas as chamadas da API. O site de terceiros limita ou bloqueia parte dos servidores de CI, e o mesmo teste passa ou falha dependendo da máquina. Deixar a pipeline disparando a cada push produziria falhas que não dizem nada sobre o sistema testado. Por isso ela fica disponível pelo botão "Run workflow", e o desenho abaixo é o que eu aplicaria contra um ambiente de aceite controlado, com acesso liberado para os runners de CI.

| Momento | O que roda | Bloqueia? |
|---|---|---|
| A cada pull request da automação | Testes unitários dos geradores + smoke | Sim: não entra código de teste quebrado |
| A cada entrega do fornecedor no ambiente de aceite | Smoke | **Sim**: se o smoke falha, o módulo nem segue para a regressão |
| Em seguida (mesma entrega) | Regressão com `PULAR_FALHAS_ESPERADAS=true` | **Sim, para regressão nova**: qualquer teste que passava e passou a falhar bloqueia o aceite |
| Todas as noites | Regressão completa, **incluindo** as falhas esperadas | Não bloqueia; gera relatório. Quando uma falha esperada passa a passar, é sinal de que o defeito foi corrigido, e o marcador é removido |

**Por que separar as falhas esperadas no aceite:** os defeitos já conhecidos estão abertos com o fornecedor. Se eles deixassem a pipeline sempre vermelha, ninguém perceberia uma regressão nova no meio deles.

**Como trato teste instável:**
1. **Prevenção**: sem espera fixa (sincronização por `cy.intercept`/`cy.wait('@alias')` e asserções com retentativa), dados únicos por teste, sessão isolada e anúncios bloqueados.
2. **Causa externa conhecida**: o 503 do ambiente é tratado na camada de suporte e nas ações dos Page Objects que dependem do servidor, sempre com registro no log.
3. **Detecção**: `retries: 1` só em CI. Um teste que passa apenas na segunda tentativa é instável, e o relatório do Cypress registra isso.
4. **Quarentena com prazo**: teste instável recorrente sai do conjunto que bloqueia, ganha um dono e um prazo, e volta só depois de corrigido. Instabilidade não é ignorada nem resolvida aumentando timeout ou repetição.
5. **Métrica**: taxa de instabilidade por spec acompanhada na execução noturna. Acima de um limite combinado, a spec entra em revisão.

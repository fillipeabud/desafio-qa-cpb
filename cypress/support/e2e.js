import './commands';
import { contasRegistradas, esvaziarRegistro } from './limpeza';

// Ignora erros de JavaScript da página: não há como separar os de anúncios dos do próprio site (ver DECISOES.md).
Cypress.on('uncaught:exception', () => false);

// Roda mesmo quando o teste falha, garantindo a limpeza das contas criadas.
afterEach(() => {
  const contas = contasRegistradas();
  esvaziarRegistro();
  contas.forEach((conta) => {
    cy.apiApagarConta(conta).then((resposta) => {
      cy.log(`Limpeza da conta ${conta.email}: HTTP ${resposta.status}`);
    });
  });
});

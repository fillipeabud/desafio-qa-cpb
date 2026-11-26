import './commands';
import { contasRegistradas, esvaziarRegistro } from './limpeza';

// Erros de scripts de terceiros (anúncios) não devem derrubar os testes.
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

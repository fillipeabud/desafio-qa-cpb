import './commands';
import { contasRegistradas, esvaziarRegistro } from './limpeza';

Cypress.on('uncaught:exception', () => false);

afterEach(() => {
  const contas = contasRegistradas();
  esvaziarRegistro();
  contas.forEach((conta) => {
    cy.apiApagarConta(conta).then((resposta) => {
      cy.log(`Limpeza da conta ${conta.email}: HTTP ${resposta.status}`);
    });
  });
});

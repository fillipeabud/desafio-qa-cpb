import './commands';
import { contasRegistradas, esvaziarRegistro } from './limpeza';

// O site é de terceiros: erros de scripts dele (anúncios, bibliotecas externas)
// não devem derrubar os nossos testes.
Cypress.on('uncaught:exception', () => false);

// Limpeza garantida: roda depois de cada teste, passe ou falhe.
afterEach(() => {
  const contas = contasRegistradas();
  esvaziarRegistro();
  contas.forEach((conta) => {
    cy.apiApagarConta(conta).then((resposta) => {
      cy.log(`Limpeza da conta ${conta.email}: HTTP ${resposta.status}`);
    });
  });
});

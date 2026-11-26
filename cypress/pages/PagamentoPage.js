const BasePage = require('./BasePage');

class PagamentoPage extends BasePage {
  /** Dados de cartão fictícios (número de teste público, sem valor real). */
  pagar(cartao) {
    cy.get('[data-qa="name-on-card"]').type(cartao.nome);
    cy.get('[data-qa="card-number"]').type(cartao.numero, { log: false });
    cy.get('[data-qa="cvc"]').type(cartao.cvc, { log: false });
    cy.get('[data-qa="expiry-month"]').type(cartao.mes);
    cy.get('[data-qa="expiry-year"]').type(cartao.ano);
    cy.get('[data-qa="pay-button"]').click();
    return this;
  }

  pedidoConfirmado() {
    return cy.get('[data-qa="order-placed"]').should('be.visible');
  }
}

module.exports = new PagamentoPage();

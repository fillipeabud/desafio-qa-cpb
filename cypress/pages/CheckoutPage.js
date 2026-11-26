const BasePage = require('./BasePage');

class CheckoutPage extends BasePage {
  enderecoDeEntrega() {
    return cy.get('#address_delivery');
  }

  enderecoDeCobranca() {
    return cy.get('#address_invoice');
  }

  /** Valor da linha "Total Amount" da revisão do pedido. */
  totalDoPedido() {
    return cy.contains('#cart_info tr', 'Total Amount')
      .find('.cart_total_price')
      .invoke('text')
      .then((texto) => Cypress.precoParaNumero(texto));
  }

  comentar(texto) {
    cy.get('textarea[name="message"]').type(texto);
    return this;
  }

  fazerPedido() {
    cy.contains('a', 'Place Order').click();
    return this;
  }
}

module.exports = new CheckoutPage();

const BasePage = require('./BasePage');
const { precoParaNumero, normalizarTexto } = require('../support/utils');

class CarrinhoPage extends BasePage {
  visitar() {
    return super.visitar('/view_cart');
  }

  linha(idProduto) {
    return cy.get(`#product-${idProduto}`);
  }

  itens() {
    return cy.get('#cart_info_table tbody').then(($corpo) => {
      return $corpo.find('tr[id^="product-"]').toArray().map((tr) => ({
        id: Number(tr.id.replace('product-', '')),
        nome: normalizarTexto(tr.querySelector('.cart_description h4').textContent),
        preco: precoParaNumero(tr.querySelector('.cart_price p').textContent),
        quantidade: Number(tr.querySelector('.cart_quantity button').textContent.trim()),
        total: precoParaNumero(tr.querySelector('.cart_total_price').textContent),
      }));
    });
  }

  remover(idProduto) {
    cy.intercept('GET', `/delete_cart/${idProduto}`).as(`remover${idProduto}`);
    cy.get(`.cart_quantity_delete[data-product-id="${idProduto}"]`).click();
    cy.wait(`@remover${idProduto}`);
    return this;
  }

  mensagemCarrinhoVazio() {
    return cy.get('#empty_cart').should('be.visible');
  }

  prosseguirParaCheckout() {
    cy.contains('.check_out', 'Proceed To Checkout').click();
    return this;
  }
}

module.exports = new CarrinhoPage();

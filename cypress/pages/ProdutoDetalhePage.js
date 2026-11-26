const BasePage = require('./BasePage');
const { TENTATIVAS_503 } = require('../support/utils');

class ProdutoDetalhePage extends BasePage {
  visitar(idProduto) {
    return super.visitar(`/product_details/${idProduto}`);
  }

  nome() {
    return cy.get('.product-information h2');
  }

  preco() {
    return cy.get('.product-information span span');
  }

  definirQuantidade(quantidade) {
    cy.get('#quantity').clear().type(String(quantidade));
    return this;
  }

  adicionarAoCarrinho(tentativa = 1) {
    cy.intercept('GET', '/add_to_cart/**').as('adicionarAoCarrinho');
    cy.get('button.cart').click();
    cy.wait('@adicionarAoCarrinho').then(({ response }) => {
      if (response.statusCode === 503 && tentativa < TENTATIVAS_503) {
        cy.log(`503 do ambiente ao adicionar ao carrinho - nova tentativa ${tentativa + 1}/${TENTATIVAS_503}`);
        this.adicionarAoCarrinho(tentativa + 1);
        return;
      }
      expect(response.statusCode, 'servidor aceitou a inclusão').to.eq(200);
    });
    return this;
  }

  confirmacaoExibida() {
    return cy.get('#cartModal').should('be.visible').and('contain', 'Added!');
  }

  continuarComprando() {
    cy.get('#cartModal .close-modal').click();
    return this;
  }
}

module.exports = new ProdutoDetalhePage();

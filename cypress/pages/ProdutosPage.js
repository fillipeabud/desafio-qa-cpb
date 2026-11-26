const BasePage = require('./BasePage');
const { normalizarTexto, paginaIndisponivel } = require('../support/utils');

class ProdutosPage extends BasePage {
  visitar() {
    return super.visitar('/products');
  }

  buscar(termo) {
    cy.get('#search_product').clear();
    if (termo) cy.get('#search_product').type(termo, { parseSpecialCharSequences: false });
    cy.get('#submit_search').click();
    cy.location('search').should('contain', 'search=');
    cy.document().then((doc) => {
      if (paginaIndisponivel(doc)) {
        cy.location('href').then((url) => cy.visitar(url));
      }
    });
    this.tituloDaLista().should('contain', 'Searched Products');
    return this;
  }

  tituloDaLista() {
    return cy.get('.features_items h2.title');
  }

  produtosExibidos() {
    return cy.get('.features_items').then(($lista) => {
      return $lista.find('.productinfo').toArray().map((card) => ({
        id: Number(card.querySelector('a.add-to-cart').dataset.productId),
        nome: normalizarTexto(card.querySelector('p').textContent),
        preco: normalizarTexto(card.querySelector('h2').textContent),
      }));
    });
  }

  contagemPorMarca() {
    return cy.get('.brands-name li a').then(($links) => {
      const contagem = {};
      $links.toArray().forEach((link) => {
        const qtd = Number(link.querySelector('span').textContent.replace(/\D/g, ''));
        const marca = normalizarTexto(link.textContent.replace(/\(\d+\)/, ''));
        contagem[marca] = qtd;
      });
      return contagem;
    });
  }
}

module.exports = new ProdutosPage();

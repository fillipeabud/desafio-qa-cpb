const BasePage = require('./BasePage');

class ProdutosPage extends BasePage {
  visitar() {
    return super.visitar('/products');
  }

  buscar(termo) {
    cy.get('#search_product').clear();
    if (termo) cy.get('#search_product').type(termo);
    cy.get('#submit_search').click();
    return this;
  }

  tituloDaLista() {
    return cy.get('.features_items h2.title');
  }

  /** Produtos exibidos na lista: [{ id, nome, preco }] */
  produtosExibidos() {
    return cy.get('.features_items').then(($lista) => {
      return $lista.find('.productinfo').toArray().map((card) => ({
        id: Number(card.querySelector('a.add-to-cart').dataset.productId),
        nome: Cypress.normalizarTexto(card.querySelector('p').textContent),
        preco: Cypress.normalizarTexto(card.querySelector('h2').textContent),
      }));
    });
  }

  /** Quantidade por marca exibida na barra lateral: { Polo: 6, ... } */
  contagemPorMarca() {
    return cy.get('.brands-name li a').then(($links) => {
      const contagem = {};
      $links.toArray().forEach((link) => {
        const qtd = Number(link.querySelector('span').textContent.replace(/\D/g, ''));
        const marca = Cypress.normalizarTexto(link.textContent.replace(/\(\d+\)/, ''));
        contagem[marca] = qtd;
      });
      return contagem;
    });
  }
}

module.exports = new ProdutosPage();

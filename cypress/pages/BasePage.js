class BasePage {
  visitar(caminho = '/') {
    cy.visitar(caminho);
    return this;
  }

  menu(nome) {
    return cy.get('.shop-menu').contains('a', nome);
  }

  usuarioLogado() {
    return cy.get('.shop-menu').contains('Logged in as');
  }
}

module.exports = BasePage;

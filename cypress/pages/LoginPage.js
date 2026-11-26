const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  visitar() {
    return super.visitar('/login');
  }

  entrar(email, senha) {
    cy.get('[data-qa="login-email"]').type(email);
    cy.get('[data-qa="login-password"]').type(senha, { log: false });
    cy.get('[data-qa="login-button"]').click();
    return this;
  }
}

module.exports = new LoginPage();

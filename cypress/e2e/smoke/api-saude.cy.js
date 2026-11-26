/**
 * Smoke da API: verifica rapidamente se catálogo e conta respondem.
 * Nenhum valor esperado é fixo: tudo vem da própria API ou dos geradores.
 */
const { gerarUsuario } = require('../../support/geradores');

describe('Smoke | API', () => {
  it('lista de produtos responde com a estrutura esperada', () => {
    cy.apiRequest('GET', 'productsList').then((resposta) => {
      expect(resposta.status).to.eq(200);
      cy.corpoJson(resposta).then((corpo) => {
        expect(corpo.responseCode).to.eq(200);
        expect(corpo.products).to.be.an('array').and.not.be.empty;
        corpo.products.forEach((produto) => {
          expect(produto).to.include.all.keys('id', 'name', 'price', 'brand', 'category');
        });
      });
    });
  });

  it('cria, autentica e apaga uma conta', () => {
    const usuario = gerarUsuario();

    cy.apiCriarConta(usuario).then((resposta) => {
      cy.corpoJson(resposta).its('responseCode').should('eq', 201);
    });

    cy.apiRequest('POST', 'verifyLogin', { email: usuario.email, password: usuario.password })
      .then((resposta) => {
        cy.corpoJson(resposta).its('responseCode').should('eq', 200);
      });
    // A exclusão é feita pela limpeza automática (afterEach).
  });
});

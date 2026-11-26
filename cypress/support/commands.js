const { registrarConta } = require('./limpeza');
const { corpoDe, paginaIndisponivel, TENTATIVAS_503 } = require('./utils');

const api = (caminho) => `${Cypress.env('apiUrl')}/${caminho}`;

Cypress.Commands.add('corpoJson', (resposta) => cy.wrap(corpoDe(resposta), { log: false }));

Cypress.Commands.add('apiRequest', (method, caminho, form, qs, tentativa = 1) => {
  return cy.request({
    method,
    url: api(caminho),
    form: Boolean(form),
    body: form,
    qs,
    failOnStatusCode: false,
  }).then((resposta) => {
    if (resposta.status === 503 && tentativa < TENTATIVAS_503) {
      cy.log(`503 do ambiente em ${method} ${caminho} - nova tentativa ${tentativa + 1}/${TENTATIVAS_503}`);
      return cy.apiRequest(method, caminho, form, qs, tentativa + 1);
    }
    return resposta;
  });
});

Cypress.Commands.add('visitar', (caminho, tentativa = 1) => {
  cy.visit(caminho, { failOnStatusCode: false });
  return cy.document().then((doc) => {
    if (paginaIndisponivel(doc) && tentativa < TENTATIVAS_503) {
      cy.log(`503 do ambiente em ${caminho} - nova tentativa ${tentativa + 1}/${TENTATIVAS_503}`);
      return cy.visitar(caminho, tentativa + 1);
    }
    expect(doc.querySelector('.shop-menu'), `página ${caminho} carregada`).to.exist;
    return cy.wrap(doc, { log: false });
  });
});

Cypress.Commands.add('apiProdutos', () => {
  return cy.apiRequest('GET', 'productsList').then((resposta) => {
    expect(resposta.status, 'productsList disponível').to.eq(200);
    return corpoDe(resposta).products;
  });
});

Cypress.Commands.add('apiSortearProdutos', (quantidade = 1) => {
  return cy.apiProdutos().then((produtos) => Cypress._.sampleSize(produtos, quantidade));
});

// Registra antes de criar: se a criação falhar no meio, a limpeza ainda tenta apagar.
Cypress.Commands.add('apiCriarConta', (usuario) => {
  registrarConta(usuario.email, usuario.password);
  return cy.apiRequest('POST', 'createAccount', usuario);
});

Cypress.Commands.add('apiApagarConta', ({ email, password }) => {
  return cy.apiRequest('DELETE', 'deleteAccount', { email, password });
});

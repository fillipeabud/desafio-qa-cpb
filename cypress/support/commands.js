const { registrarConta } = require('./limpeza');

const api = (caminho) => `${Cypress.env('apiUrl')}/${caminho}`;

/**
 * A API devolve JSON com Content-Type text/html; por isso o corpo pode chegar como texto.
 * Este helper garante sempre um objeto.
 */
Cypress.Commands.add('corpoJson', (resposta) => {
  const corpo = typeof resposta.body === 'string' ? JSON.parse(resposta.body) : resposta.body;
  return cy.wrap(corpo, { log: false });
});

/** Chamada genérica à API com parâmetros em formulário (formato usado pelo site). */
Cypress.Commands.add('apiRequest', (method, caminho, form) => {
  return cy.request({
    method,
    url: api(caminho),
    form: Boolean(form),
    body: form,
    failOnStatusCode: false,
  });
});

/** Cria a conta pela API e a registra para limpeza automática. */
Cypress.Commands.add('apiCriarConta', (usuario) => {
  registrarConta(usuario.email, usuario.password);
  return cy.apiRequest('POST', 'createAccount', usuario);
});

/** Apaga a conta pela API. Usado na limpeza e nos testes do ciclo de vida. */
Cypress.Commands.add('apiApagarConta', ({ email, password }) => {
  return cy.apiRequest('DELETE', 'deleteAccount', { email, password });
});

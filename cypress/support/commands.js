const { registrarConta } = require('./limpeza');

const api = (caminho) => `${Cypress.env('apiUrl')}/${caminho}`;

/**
 * O ambiente é compartilhado e devolve "503 Service Unavailable" de forma intermitente.
 * Só nesse caso a chamada é repetida (sem espera fixa), com registro no log.
 * Qualquer outro status volta para o teste decidir: defeito do sistema não é mascarado.
 */
const TENTATIVAS_503 = 3;

/** Converte "Rs. 1,500" em 1500. */
Cypress.precoParaNumero = (texto) => Number(String(texto).replace(/[^\d-]/g, ''));

/** Normaliza espaços: a tela renderiza alguns nomes com espaços duplos no HTML. */
Cypress.normalizarTexto = (texto) => String(texto).replace(/\s+/g, ' ').trim();

/**
 * A API devolve JSON com Content-Type text/html; por isso o corpo pode chegar como texto.
 * Converte sempre para objeto e, se não for JSON, falha com uma mensagem clara.
 */
Cypress.corpoDe = (resposta) => {
  if (typeof resposta.body !== 'string') return resposta.body;
  try {
    return JSON.parse(resposta.body);
  } catch (e) {
    throw new Error(`Resposta não é JSON (HTTP ${resposta.status}): ${resposta.body.slice(0, 80)}`);
  }
};

Cypress.Commands.add('corpoJson', (resposta) => cy.wrap(Cypress.corpoDe(resposta), { log: false }));

/** Chamada genérica à API com parâmetros em formulário (formato usado pelo site). */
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
      cy.log(`⚠️ 503 do ambiente em ${method} ${caminho} – nova tentativa ${tentativa + 1}/${TENTATIVAS_503}`);
      return cy.apiRequest(method, caminho, form, qs, tentativa + 1);
    }
    return resposta;
  });
});

/** Visita uma página repetindo apenas quando o ambiente responde 503. */
Cypress.Commands.add('visitar', (caminho, tentativa = 1) => {
  cy.visit(caminho, { failOnStatusCode: false });
  return cy.document().then((doc) => {
    const indisponivel = !doc.querySelector('.shop-menu') && /unavailable|heavy load/i.test(doc.body.innerText);
    if (indisponivel && tentativa < TENTATIVAS_503) {
      cy.log(`⚠️ 503 do ambiente em ${caminho} – nova tentativa ${tentativa + 1}/${TENTATIVAS_503}`);
      return cy.visitar(caminho, tentativa + 1);
    }
    expect(doc.querySelector('.shop-menu'), `página ${caminho} carregada`).to.exist;
    return cy.wrap(doc, { log: false });
  });
});

/** Lista de produtos vinda da API: é a fonte dos dados esperados nos testes de tela. */
Cypress.Commands.add('apiProdutos', () => {
  return cy.apiRequest('GET', 'productsList').then((resposta) => {
    expect(resposta.status, 'productsList disponível').to.eq(200);
    return Cypress.corpoDe(resposta).products;
  });
});

/** Sorteia N produtos distintos da API, para não depender de IDs fixos. */
Cypress.Commands.add('apiSortearProdutos', (quantidade = 1) => {
  return cy.apiProdutos().then((produtos) => Cypress._.sampleSize(produtos, quantidade));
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

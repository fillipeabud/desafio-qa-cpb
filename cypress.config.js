const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // Sem "www": tela e API no mesmo domínio, compartilhando a sessão (cookies) do carrinho.
    baseUrl: process.env.CYPRESS_BASE_URL || 'https://automationexercise.com',
    env: {
      apiUrl: process.env.CYPRESS_API_URL || 'https://automationexercise.com/api',
    },
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    // Cada teste começa com cookies, localStorage e sessionStorage limpos (sessão própria).
    testIsolation: true,
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    pageLoadTimeout: 60000,
    viewportWidth: 1366,
    viewportHeight: 768,
    video: false,
    screenshotOnRunFailure: true,
    // Em CI, 1 nova tentativa para sinalizar instabilidade; localmente, nenhuma.
    retries: { runMode: 1, openMode: 0 },
    // Site de terceiros com muitos anúncios: bloquear evita pop-ups, lentidão e testes instáveis.
    blockHosts: [
      '*googlesyndication.com',
      '*doubleclick.net',
      '*googleadservices.com',
      '*google-analytics.com',
      '*googletagmanager.com',
      '*adservice.google.com',
      '*fundingchoicesmessages.google.com',
      '*googletagservices.com',
    ],
  },
});

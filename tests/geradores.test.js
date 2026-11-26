// Testes unitários dos geradores (não dependem do site). Rodar: npm run test:unit
const test = require('node:test');
const assert = require('node:assert');
const { gerarUsuario, PAISES } = require('../cypress/support/geradores');

test('Conta gerada segue as regras do ambiente (prefixo QA_ e e-mail de exemplo)', () => {
  const u = gerarUsuario();
  assert.match(u.name, /^QA_/);
  assert.match(u.email, /^qa_fillipe_\d+@example\.com$/);
  assert.ok(PAISES.includes(u.country));
});

test('Contas geradas são únicas', () => {
  const emails = Array.from({ length: 200 }, () => gerarUsuario().email);
  assert.equal(new Set(emails).size, emails.length);
});

test('Contém todos os campos exigidos pela API createAccount', () => {
  const obrigatorios = ['name', 'email', 'password', 'title', 'birth_date', 'birth_month',
    'birth_year', 'firstname', 'lastname', 'company', 'address1', 'address2', 'country',
    'zipcode', 'state', 'city', 'mobile_number'];
  const u = gerarUsuario();
  obrigatorios.forEach((campo) => assert.ok(u[campo], `campo ausente: ${campo}`));
});

test('Permite sobrescrever campos para testes data-driven', () => {
  assert.equal(gerarUsuario({ country: 'Canada' }).country, 'Canada');
});

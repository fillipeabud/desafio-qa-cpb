/**
 * Geradores de dados fictícios.
 * Cada chamada produz uma conta única (nome com prefixo QA_ e e-mail em domínio de exemplo),
 * o que mantém os testes independentes entre si e de outras pessoas que usam o ambiente.
 */
const { faker } = require('@faker-js/faker');

const PREFIXO = 'QA_Fillipe';
const DOMINIO = 'example.com';

// Países aceitos no formulário de cadastro do site.
const PAISES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

function idUnico() {
  return `${Date.now()}${faker.string.numeric(4)}`;
}

/**
 * Gera os dados de uma conta no formato aceito pela API createAccount.
 * Campos podem ser sobrescritos: gerarUsuario({ country: 'Canada' }).
 */
function gerarUsuario(sobrescrever = {}) {
  const id = idUnico();
  const nascimento = faker.date.birthdate({ min: 18, max: 70, mode: 'age' });

  return {
    name: `${PREFIXO}_${id}`,
    email: `qa_fillipe_${id}@${DOMINIO}`,
    password: faker.internet.password({ length: 12, prefix: 'Qa1!' }),
    title: faker.helpers.arrayElement(['Mr', 'Mrs']),
    birth_date: String(nascimento.getDate()),
    birth_month: MESES[nascimento.getMonth()],
    birth_year: String(nascimento.getFullYear()),
    firstname: `QA_${faker.person.firstName()}`,
    lastname: faker.person.lastName(),
    company: 'QA Teste Ltda',
    address1: `Rua Ficticia ${faker.number.int({ min: 1, max: 999 })}`,
    address2: 'Bloco Teste',
    country: faker.helpers.arrayElement(PAISES),
    state: 'Estado Teste',
    city: 'Cidade Teste',
    zipcode: faker.string.numeric(8),
    // Faixa 555-01xx: reservada para uso fictício.
    mobile_number: `555-01${faker.string.numeric(2)}`,
    ...sobrescrever,
  };
}

module.exports = { PREFIXO, DOMINIO, PAISES, gerarUsuario };

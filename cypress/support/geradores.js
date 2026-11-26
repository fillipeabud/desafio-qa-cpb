const { faker } = require('@faker-js/faker');

const PREFIXO = 'QA_Fillipe';
const DOMINIO = 'example.com';

const PAISES = ['India', 'United States', 'Canada', 'Australia', 'Israel', 'New Zealand', 'Singapore'];

const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

let contador = 0;
function idUnico() {
  contador += 1;
  return `${Date.now()}${String(contador).padStart(3, '0')}${faker.string.numeric(3)}`;
}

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
    mobile_number: `555-01${faker.string.numeric(2)}`,
    ...sobrescrever,
  };
}

module.exports = { PREFIXO, DOMINIO, PAISES, gerarUsuario };

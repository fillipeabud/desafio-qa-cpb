/**
 * Frente 3 – API de conta: ciclo de vida e tratamento de dado pessoal.
 * Técnicas: transição de estado (inexistente → criada → atualizada → apagada)
 * e partição de equivalência nas validações de cadastro.
 */
const { gerarUsuario, PAISES } = require('../../support/geradores');
const { itFalhaEsperada } = require('../../support/falhaEsperada');

const corpoDe = (resposta) => Cypress.corpoDe(resposta);

describe('Regressão | API – conta', () => {
  it('ciclo de vida completo: criar → consultar → entrar → atualizar → consultar → apagar', () => {
    const usuario = gerarUsuario();
    const novaCidade = `Cidade QA ${Date.now()}`;

    cy.apiCriarConta(usuario).then((r) => {
      expect(corpoDe(r)).to.deep.eq({ responseCode: 201, message: 'User created!' });
    });

    cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email }).then((r) => {
      const { user } = corpoDe(r);
      expect(user).to.include({
        email: usuario.email,
        name: usuario.name,
        first_name: usuario.firstname,
        last_name: usuario.lastname,
        city: usuario.city,
        country: usuario.country,
      });
    });

    cy.apiRequest('POST', 'verifyLogin', { email: usuario.email, password: usuario.password }).then((r) => {
      expect(corpoDe(r)).to.deep.eq({ responseCode: 200, message: 'User exists!' });
    });

    cy.apiRequest('PUT', 'updateAccount', { ...usuario, city: novaCidade }).then((r) => {
      expect(corpoDe(r)).to.deep.eq({ responseCode: 200, message: 'User updated!' });
    });

    cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email })
      .then((r) => expect(corpoDe(r).user.city).to.eq(novaCidade));

    cy.apiApagarConta(usuario).then((r) => {
      expect(corpoDe(r)).to.deep.eq({ responseCode: 200, message: 'Account deleted!' });
    });

    // Depois de apagada, a conta não pode mais ser consultada nem usada para entrar.
    cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email })
      .then((r) => expect(corpoDe(r).responseCode).to.eq(404));
    cy.apiRequest('POST', 'verifyLogin', { email: usuario.email, password: usuario.password })
      .then((r) => expect(corpoDe(r).responseCode).to.eq(404));
  });

  it('não permite cadastrar duas contas com o mesmo e-mail', () => {
    const usuario = gerarUsuario();
    cy.apiCriarConta(usuario);
    cy.apiCriarConta({ ...usuario, name: `${usuario.name}_2` }).then((r) => {
      expect(corpoDe(r)).to.deep.eq({ responseCode: 400, message: 'Email already exists!' });
    });
  });

  it('senha errada não autentica, não atualiza e não apaga a conta', () => {
    const usuario = gerarUsuario();
    cy.apiCriarConta(usuario);

    cy.apiRequest('POST', 'verifyLogin', { email: usuario.email, password: 'senha_errada' })
      .then((r) => expect(corpoDe(r).responseCode).to.eq(404));
    cy.apiRequest('PUT', 'updateAccount', { ...usuario, password: 'senha_errada', city: 'Alterada' })
      .then((r) => expect(corpoDe(r).responseCode).to.not.eq(200));
    cy.apiApagarConta({ email: usuario.email, password: 'senha_errada' })
      .then((r) => expect(corpoDe(r).responseCode).to.not.eq(200));

    cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email })
      .then((r) => expect(corpoDe(r).user.city).to.eq(usuario.city));
  });

  // Data-driven: todos os países oferecidos no cadastro são aceitos e persistidos.
  PAISES.forEach((pais) => {
    it(`aceita e persiste o país "${pais}"`, () => {
      const usuario = gerarUsuario({ country: pais });
      cy.apiCriarConta(usuario).then((r) => expect(corpoDe(r).responseCode).to.eq(201));
      cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email })
        .then((r) => expect(corpoDe(r).user.country).to.eq(pais));
    });
  });

  context('dado pessoal', () => {
    it('a consulta da conta nunca devolve a senha', () => {
      const usuario = gerarUsuario();
      cy.apiCriarConta(usuario);
      cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email }).then((r) => {
        expect(corpoDe(r).user).to.not.have.any.keys('password');
        expect(JSON.stringify(corpoDe(r))).to.not.contain(usuario.password);
      });
    });

    itFalhaEsperada('OBS-03', 'dados pessoais não devem ser expostos só com o e-mail, sem autenticação', () => {
      const usuario = gerarUsuario();
      cy.apiCriarConta(usuario);
      cy.apiRequest('GET', 'getUserDetailByEmail', null, { email: usuario.email }).then((r) => {
        expect(corpoDe(r), 'resposta sem dados pessoais').to.not.have.property('user');
      });
    });
  });

  // Data-driven (tabela de decisão): entradas que um cadastro deveria recusar.
  const entradasInvalidas = [
    { caso: 'e-mail sem @', campos: (u) => ({ email: u.email.replace('@', '_') }) },
    { caso: 'senha vazia', campos: () => ({ password: '' }) },
    { caso: 'nome vazio', campos: () => ({ name: '' }) },
    { caso: 'data inexistente (31 de fevereiro)', campos: () => ({ birth_date: '31', birth_month: 'February' }) },
    { caso: 'ano de nascimento no futuro', campos: () => ({ birth_year: String(new Date().getFullYear() + 1) }) },
    { caso: 'título fora da lista', campos: () => ({ title: 'QA_Invalido' }) },
    { caso: 'país fora da lista', campos: () => ({ country: 'QA_Pais_Invalido' }) },
  ];

  context('validação de cadastro', () => {
    entradasInvalidas.forEach(({ caso, campos }) => {
      itFalhaEsperada('OBS-05', `recusa ${caso}`, () => {
        const base = gerarUsuario();
        const usuario = { ...base, ...campos(base) };
        cy.apiCriarConta(usuario).then((r) => {
          expect(corpoDe(r).responseCode, caso).to.eq(400);
        });
      });
    });
  });
});

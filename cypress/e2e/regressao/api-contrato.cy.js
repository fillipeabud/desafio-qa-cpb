/**
 * Frentes 2 e 3 – Contrato da API: status HTTP × código no corpo, estrutura e métodos indevidos.
 * Técnica: tabela de decisão (endpoint × método → resposta esperada).
 */
const { itFalhaEsperada } = require('../../support/falhaEsperada');

const MSG_METODO = 'This request method is not supported.';

const corpoDe = (resposta) => Cypress.corpoDe(resposta);

describe('Regressão | API – contrato', () => {
  context('estrutura das respostas', () => {
    it('productsList: cada produto tem id, nome, preço, marca e categoria completa', () => {
      cy.apiRequest('GET', 'productsList').then((resposta) => {
        const corpo = corpoDe(resposta);
        expect(corpo).to.have.all.keys('responseCode', 'products');
        corpo.products.forEach((p) => {
          expect(p.id, 'id').to.be.a('number');
          expect(p.name, 'name').to.be.a('string').and.not.be.empty;
          expect(p.price, 'price').to.match(/^Rs\. \d+$/);
          expect(p.brand, 'brand').to.be.a('string').and.not.be.empty;
          expect(p.category.category, 'category').to.be.a('string').and.not.be.empty;
          expect(p.category.usertype.usertype, 'usertype').to.be.a('string').and.not.be.empty;
        });
        expect(Cypress._.uniqBy(corpo.products, 'id'), 'ids únicos').to.have.length(corpo.products.length);
      });
    });

    it('brandsList: toda marca de produto existe na lista de marcas', () => {
      cy.apiProdutos().then((produtos) => {
        cy.apiRequest('GET', 'brandsList').then((resposta) => {
          const marcas = corpoDe(resposta).brands.map((b) => b.brand);
          Cypress._.uniq(produtos.map((p) => p.brand)).forEach((marca) => {
            expect(marcas, `marca ${marca}`).to.include(marca);
          });
        });
      });
    });

    it('searchProduct: todo resultado contém o termo no nome ou na categoria', () => {
      cy.apiRequest('POST', 'searchProduct', { search_product: 'top' }).then((resposta) => {
        const corpo = corpoDe(resposta);
        expect(corpo.products).to.not.be.empty;
        corpo.products.forEach((p) => {
          const texto = `${p.name} ${p.category.category}`.toLowerCase();
          expect(texto, `produto ${p.id}`).to.contain('top');
        });
      });
    });

    it('searchProduct sem o parâmetro informa erro 400 no corpo', () => {
      cy.apiRequest('POST', 'searchProduct', {}).then((resposta) => {
        expect(corpoDe(resposta)).to.deep.eq({
          responseCode: 400,
          message: 'Bad request, search_product parameter is missing in POST request.',
        });
      });
    });
  });

  // Data-driven: métodos que a API não deve aceitar.
  const metodosIndevidos = [
    { metodo: 'POST', caminho: 'productsList' },
    { metodo: 'PUT', caminho: 'productsList' },
    { metodo: 'DELETE', caminho: 'productsList' },
    { metodo: 'PUT', caminho: 'brandsList' },
    { metodo: 'POST', caminho: 'brandsList' },
    { metodo: 'GET', caminho: 'searchProduct' },
    { metodo: 'DELETE', caminho: 'verifyLogin' },
  ];

  context('métodos indevidos são recusados', () => {
    metodosIndevidos.forEach(({ metodo, caminho }) => {
      it(`${metodo} ${caminho}: recusa com código 405 e mensagem padrão no corpo`, () => {
        cy.apiRequest(metodo, caminho).then((resposta) => {
          const corpo = corpoDe(resposta);
          expect(corpo.responseCode).to.eq(405);
          expect(corpo.message).to.eq(MSG_METODO);
        });
      });
    });

    itFalhaEsperada('OBS-04', 'o status HTTP deve ser igual ao código informado no corpo', () => {
      metodosIndevidos.forEach(({ metodo, caminho }) => {
        cy.apiRequest(metodo, caminho).then((resposta) => {
          expect(resposta.status, `${metodo} ${caminho}`).to.eq(corpoDe(resposta).responseCode);
        });
      });
    });

    itFalhaEsperada('OBS-04', 'respostas devem ser JSON (Content-Type application/json)', () => {
      cy.apiRequest('GET', 'productsList').its('headers.content-type').should('contain', 'application/json');
    });
  });

  itFalhaEsperada('OBS-10', 'busca deve ignorar espaços no início e no fim do termo', () => {
    cy.apiRequest('POST', 'searchProduct', { search_product: 'top' }).then((semEspaco) => {
      cy.apiRequest('POST', 'searchProduct', { search_product: '  top  ' }).then((comEspaco) => {
        expect(corpoDe(comEspaco).products.length).to.eq(corpoDe(semEspaco).products.length);
      });
    });
  });
});

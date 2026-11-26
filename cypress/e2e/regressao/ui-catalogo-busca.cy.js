const ProdutosPage = require('../../pages/ProdutosPage');
const { normalizarTexto } = require('../../support/utils');

const ordenarPorId = (lista) => Cypress._.sortBy(lista, 'id');

const daApi = (produtos) => produtos.map((p) => ({
  id: p.id,
  nome: normalizarTexto(p.name),
  preco: normalizarTexto(p.price),
}));

describe('Regressão | Catálogo e busca - tela x API', () => {
  it('a lista de produtos da tela é igual à da API (ids, nomes e preços)', () => {
    cy.apiProdutos().then((produtosApi) => {
      ProdutosPage.visitar();
      ProdutosPage.produtosExibidos().then((produtosTela) => {
        expect(ordenarPorId(produtosTela)).to.deep.eq(ordenarPorId(daApi(produtosApi)));
      });
    });
  });

  it('a contagem por marca na tela é igual à da API', () => {
    cy.apiProdutos().then((produtosApi) => {
      const contagemApi = Cypress._.countBy(produtosApi, 'brand');
      ProdutosPage.visitar();
      ProdutosPage.contagemPorMarca().should('deep.eq', contagemApi);
    });
  });

  it('o detalhe do produto mostra o nome e o preço da API', () => {
    cy.apiSortearProdutos(1).then(([produto]) => {
      cy.visitar(`/product_details/${produto.id}`);
      cy.get('.product-information h2').invoke('text').then(normalizarTexto)
        .should('eq', normalizarTexto(produto.name));
      cy.get('.product-information span span').invoke('text').then(normalizarTexto)
        .should('eq', normalizarTexto(produto.price));
      cy.get('.product-information').should('contain', produto.brand);
    });
  });

  const termos = [
    { caso: 'termo comum', termo: 'top' },
    { caso: 'maiúsculas', termo: 'TOP' },
    { caso: 'com hífen', termo: 't-shirt' },
    { caso: 'sem hífen', termo: 'tshirt' },
    { caso: 'nome de marca', termo: 'Polo' },
    { caso: 'sem resultado', termo: 'qa_termo_inexistente' },
  ];

  termos.forEach(({ caso, termo }) => {
    it(`busca "${termo}" (${caso}): tela e API retornam os mesmos produtos`, () => {
      cy.apiRequest('POST', 'searchProduct', { search_product: termo })
        .then((resposta) => cy.corpoJson(resposta))
        .then((corpo) => {
          ProdutosPage.visitar().buscar(termo);
          ProdutosPage.produtosExibidos().then((produtosTela) => {
            expect(ordenarPorId(produtosTela)).to.deep.eq(ordenarPorId(daApi(corpo.products)));
          });
        });
    });
  });

});

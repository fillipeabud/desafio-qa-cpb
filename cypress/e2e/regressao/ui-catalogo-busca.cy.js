/**
 * Frente 2 – Catálogo e busca: a tela e a API devem contar a mesma história.
 * Técnica: partição de equivalência nos termos de busca (comum, maiúsculas, com espaços,
 * com hífen, nome de marca, sem resultado, vazio).
 */
const ProdutosPage = require('../../pages/ProdutosPage');

const ordenarPorId = (lista) => Cypress._.sortBy(lista, 'id');

const daApi = (produtos) => produtos.map((p) => ({
  id: p.id,
  nome: Cypress.normalizarTexto(p.name),
  preco: Cypress.normalizarTexto(p.price),
}));

describe('Regressão | Catálogo e busca – tela × API', () => {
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
      cy.get('.product-information h2').invoke('text').then(Cypress.normalizarTexto)
        .should('eq', Cypress.normalizarTexto(produto.name));
      cy.get('.product-information span span').invoke('text').then(Cypress.normalizarTexto)
        .should('eq', Cypress.normalizarTexto(produto.price));
      cy.get('.product-information').should('contain', produto.brand);
    });
  });

  // Data-driven: o resultado esperado vem da API de busca, nunca fixo no teste.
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

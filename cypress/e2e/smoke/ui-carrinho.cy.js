/**
 * Smoke da tela: um produto sorteado da API entra no carrinho de visitante
 * com o nome e o preço que a API informa.
 */
const ProdutoDetalhePage = require('../../pages/ProdutoDetalhePage');
const CarrinhoPage = require('../../pages/CarrinhoPage');

describe('Smoke | Carrinho de visitante', () => {
  it('adiciona um produto e o carrinho mostra os dados da API', () => {
    cy.apiSortearProdutos(1).then(([produto]) => {
      ProdutoDetalhePage.visitar(produto.id).adicionarAoCarrinho();
      ProdutoDetalhePage.confirmacaoExibida();

      CarrinhoPage.visitar();
      CarrinhoPage.itens().then((itens) => {
        expect(itens).to.have.length(1);
        expect(itens[0]).to.deep.include({
          id: produto.id,
          nome: Cypress.normalizarTexto(produto.name),
          preco: Cypress.precoParaNumero(produto.price),
          quantidade: 1,
        });
      });
    });
  });
});

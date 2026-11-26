const ProdutoDetalhePage = require('../../pages/ProdutoDetalhePage');
const CarrinhoPage = require('../../pages/CarrinhoPage');
const { precoParaNumero, normalizarTexto } = require('../../support/utils');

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
          nome: normalizarTexto(produto.name),
          preco: precoParaNumero(produto.price),
          quantidade: 1,
        });
      });
    });
  });
});

/**
 * Frente 1 – Carrinho de visitante (sem login): quantidade, total e remoção.
 * Técnicas: partição de equivalência e valor limite (quantidade), transição de estado (vazio → com itens → vazio).
 */
const ProdutoDetalhePage = require('../../pages/ProdutoDetalhePage');
const CarrinhoPage = require('../../pages/CarrinhoPage');
const { itFalhaEsperada } = require('../../support/falhaEsperada');

describe('Regressão | Carrinho de visitante', () => {
  // Data-driven: quantidades válidas (limite inferior, valor comum e valor alto).
  [1, 2, 10].forEach((quantidade) => {
    it(`quantidade ${quantidade}: total da linha = preço × quantidade`, () => {
      cy.apiSortearProdutos(1).then(([produto]) => {
        ProdutoDetalhePage.visitar(produto.id).definirQuantidade(quantidade).adicionarAoCarrinho();

        CarrinhoPage.visitar();
        CarrinhoPage.itens().then(([item]) => {
          const preco = Cypress.precoParaNumero(produto.price);
          expect(item.quantidade).to.eq(quantidade);
          expect(item.preco).to.eq(preco);
          expect(item.total).to.eq(preco * quantidade);
        });
      });
    });
  });

  it('adicionar o mesmo produto duas vezes soma as quantidades em uma única linha', () => {
    cy.apiSortearProdutos(1).then(([produto]) => {
      ProdutoDetalhePage.visitar(produto.id).definirQuantidade(2).adicionarAoCarrinho();
      ProdutoDetalhePage.continuarComprando().definirQuantidade(3).adicionarAoCarrinho();

      CarrinhoPage.visitar();
      CarrinhoPage.itens().then((itens) => {
        expect(itens).to.have.length(1);
        expect(itens[0].quantidade).to.eq(5);
        expect(itens[0].total).to.eq(Cypress.precoParaNumero(produto.price) * 5);
      });
    });
  });

  it('remove itens um a um até o carrinho ficar vazio', () => {
    cy.apiSortearProdutos(2).then(([produtoA, produtoB]) => {
      ProdutoDetalhePage.visitar(produtoA.id).adicionarAoCarrinho();
      ProdutoDetalhePage.visitar(produtoB.id).adicionarAoCarrinho();

      CarrinhoPage.visitar();
      CarrinhoPage.itens().should('have.length', 2);

      CarrinhoPage.remover(produtoA.id);
      CarrinhoPage.linha(produtoA.id).should('not.exist');
      CarrinhoPage.linha(produtoB.id).should('be.visible');

      CarrinhoPage.remover(produtoB.id);
      CarrinhoPage.mensagemCarrinhoVazio();

      // A remoção precisa persistir no servidor, não só na tela.
      cy.reload();
      CarrinhoPage.mensagemCarrinhoVazio();
    });
  });

  it('o carrinho é da sessão: um novo visitante começa com o carrinho vazio', () => {
    cy.apiSortearProdutos(1).then(([produto]) => {
      ProdutoDetalhePage.visitar(produto.id).adicionarAoCarrinho();
      cy.clearAllCookies();
      CarrinhoPage.visitar();
      CarrinhoPage.mensagemCarrinhoVazio();
    });
  });

  // Data-driven: quantidades inválidas (abaixo do limite mínimo).
  [0, -3].forEach((quantidade) => {
    itFalhaEsperada('OBS-01', `quantidade ${quantidade} não deve entrar no carrinho`, () => {
      cy.apiSortearProdutos(1).then(([produto]) => {
        ProdutoDetalhePage.visitar(produto.id).definirQuantidade(quantidade).adicionarAoCarrinho();
        CarrinhoPage.visitar();
        CarrinhoPage.mensagemCarrinhoVazio();
      });
    });
  });

  itFalhaEsperada('OBS-02', 'produto inexistente não deve quebrar o carrinho do visitante', () => {
    cy.apiProdutos().then((produtos) => {
      const idInexistente = Math.max(...produtos.map((p) => p.id)) + 1000;
      cy.request(`/add_to_cart/${idInexistente}`);

      cy.request({ url: '/view_cart', failOnStatusCode: false }).then((resposta) => {
        expect(resposta.status, 'página do carrinho continua disponível').to.eq(200);
        expect(resposta.body, 'sem página de debug do servidor').not.to.contain('Traceback');
      });
    });
  });
});

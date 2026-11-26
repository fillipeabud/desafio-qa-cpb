/**
 * Frente 4 – Compra de ponta a ponta:
 * cria a conta pela API, entra pela tela, compra e confere o resultado.
 */
const { faker } = require('@faker-js/faker');
const { gerarUsuario } = require('../../support/geradores');
const LoginPage = require('../../pages/LoginPage');
const ProdutoDetalhePage = require('../../pages/ProdutoDetalhePage');
const CarrinhoPage = require('../../pages/CarrinhoPage');
const CheckoutPage = require('../../pages/CheckoutPage');
const PagamentoPage = require('../../pages/PagamentoPage');
const { itFalhaEsperada } = require('../../support/falhaEsperada');

// Cartão fictício: número de teste público, sem valor real.
const cartaoFicticio = (usuario) => ({
  nome: `${usuario.firstname} ${usuario.lastname}`,
  numero: '4111111111111111',
  cvc: '123',
  mes: '12',
  ano: String(new Date().getFullYear() + 3),
});

function prepararClienteLogado() {
  const usuario = gerarUsuario();
  cy.apiCriarConta(usuario).then((r) => {
    const corpo = Cypress.corpoDe(r);
    expect(corpo.responseCode, 'conta criada pela API').to.eq(201);
  });
  LoginPage.visitar().entrar(usuario.email, usuario.password);
  LoginPage.usuarioLogado().should('contain', usuario.name);
  return cy.wrap(usuario);
}

describe('Regressão | Compra de ponta a ponta', () => {
  it('cliente criado pela API compra dois produtos e o pedido é confirmado com os valores corretos', () => {
    prepararClienteLogado().then((usuario) => {
      cy.apiSortearProdutos(2).then((produtos) => {
        const quantidades = produtos.map(() => faker.number.int({ min: 1, max: 3 }));

        produtos.forEach((produto, i) => {
          ProdutoDetalhePage.visitar(produto.id).definirQuantidade(quantidades[i]).adicionarAoCarrinho();
        });

        const totalEsperado = produtos.reduce(
          (soma, p, i) => soma + Cypress.precoParaNumero(p.price) * quantidades[i],
          0,
        );

        CarrinhoPage.visitar();
        CarrinhoPage.itens().should('have.length', 2);
        CarrinhoPage.prosseguirParaCheckout();

        // O endereço exibido é o cadastrado pela API.
        CheckoutPage.enderecoDeEntrega()
          .should('contain', usuario.firstname)
          .and('contain', usuario.lastname)
          .and('contain', usuario.address1)
          .and('contain', usuario.city)
          .and('contain', usuario.country)
          .and('contain', usuario.mobile_number);
        CheckoutPage.enderecoDeCobranca().should('contain', usuario.address1);

        CheckoutPage.totalDoPedido().should('eq', totalEsperado);

        CheckoutPage.comentar('Pedido de teste automatizado QA').fazerPedido();
        PagamentoPage.pagar(cartaoFicticio(usuario));
        PagamentoPage.pedidoConfirmado().and('contain', 'Order Placed!');

        // Depois da compra, o carrinho do cliente deve estar vazio.
        CarrinhoPage.visitar();
        CarrinhoPage.mensagemCarrinhoVazio();
      });
    });
  });

  itFalhaEsperada('OBS-01', 'checkout não deve aceitar pedido com quantidade negativa', () => {
    prepararClienteLogado().then(() => {
      cy.apiSortearProdutos(2).then(([produtoValido, produtoNegativo]) => {
        ProdutoDetalhePage.visitar(produtoValido.id).adicionarAoCarrinho();
        ProdutoDetalhePage.visitar(produtoNegativo.id).definirQuantidade(-2).adicionarAoCarrinho();

        CarrinhoPage.visitar().prosseguirParaCheckout();
        // O total nunca pode ser menor que o preço do único item válido.
        CheckoutPage.totalDoPedido().should('be.gte', Cypress.precoParaNumero(produtoValido.price));
      });
    });
  });
});

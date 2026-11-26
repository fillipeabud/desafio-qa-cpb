// Afirma o comportamento correto: passa quando o fornecedor corrigir o defeito.
function itFalhaEsperada(obs, titulo, fn) {
  const nome = `[FALHA ESPERADA - ${obs}] ${titulo}`;
  if (Cypress.env('PULAR_FALHAS_ESPERADAS')) {
    return it.skip(nome, fn);
  }
  return it(nome, fn);
}

module.exports = { itFalhaEsperada };

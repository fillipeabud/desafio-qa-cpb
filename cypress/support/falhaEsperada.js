/**
 * Teste que FALHA HOJE por causa de um defeito conhecido.
 *
 * - O título recebe o prefixo [FALHA ESPERADA - OBS-xx], ligando o teste à observação documentada.
 * - O teste afirma o comportamento CORRETO; quando o fornecedor corrigir o defeito, ele passa
 *   e o prefixo deve ser removido.
 * - Na pipeline de aceite, pode ser pulado com --env PULAR_FALHAS_ESPERADAS=true,
 *   para que defeitos já conhecidos não escondam regressões novas.
 */
function itFalhaEsperada(obs, titulo, fn) {
  const nome = `[FALHA ESPERADA - ${obs}] ${titulo}`;
  if (Cypress.env('PULAR_FALHAS_ESPERADAS')) {
    return it.skip(nome, fn);
  }
  return it(nome, fn);
}

module.exports = { itFalhaEsperada };

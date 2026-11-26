// Só repete em 503 (instabilidade do ambiente). Outros status chegam ao teste para não mascarar defeito.
const TENTATIVAS_503 = 3;

const paginaIndisponivel = (doc) => !doc.querySelector('.shop-menu') && /unavailable|heavy load/i.test(doc.body.innerText);

const precoParaNumero = (texto) => Number(String(texto).replace(/[^\d-]/g, ''));

const normalizarTexto = (texto) => String(texto).replace(/\s+/g, ' ').trim();

// A API devolve JSON com Content-Type text/html, então o corpo pode chegar como texto.
const corpoDe = (resposta) => {
  if (typeof resposta.body !== 'string') return resposta.body;
  try {
    return JSON.parse(resposta.body);
  } catch (e) {
    throw new Error(`Resposta não é JSON (HTTP ${resposta.status}): ${resposta.body.slice(0, 80)}`);
  }
};

module.exports = { TENTATIVAS_503, paginaIndisponivel, precoParaNumero, normalizarTexto, corpoDe };

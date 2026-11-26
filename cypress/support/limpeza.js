/**
 * Registro das contas criadas durante o teste.
 * A conta é registrada ANTES de ser criada; o afterEach (em e2e.js) apaga todas,
 * inclusive quando o teste falha no meio do caminho.
 */
let contas = [];

const registrarConta = (email, password) => {
  contas.push({ email, password });
};

const contasRegistradas = () => [...contas];

const esvaziarRegistro = () => {
  contas = [];
};

module.exports = { registrarConta, contasRegistradas, esvaziarRegistro };

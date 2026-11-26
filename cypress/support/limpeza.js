let contas = [];

const registrarConta = (email, password) => {
  contas.push({ email, password });
};

const contasRegistradas = () => [...contas];

const esvaziarRegistro = () => {
  contas = [];
};

module.exports = { registrarConta, contasRegistradas, esvaziarRegistro };

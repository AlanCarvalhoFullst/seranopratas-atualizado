const bcrypt = require('bcrypt');

const ROUNDS = 10; // força da criptografia

async function gerarHashSenha(senha) {
  const hash = await bcrypt.hash(senha, ROUNDS);
  return hash;
}

async function compararSenha(senhaDigitada, senhaHash) {
  const ok = await bcrypt.compare(senhaDigitada, senhaHash);
  return ok;
}

module.exports = { gerarHashSenha, compararSenha };

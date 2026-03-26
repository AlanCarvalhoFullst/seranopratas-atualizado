const jwt = require('jsonwebtoken');
const CONFIG = require('../config/config');

function gerarToken(payload) {
  const token = jwt.sign(
    payload,
    CONFIG.AUTH.JWT_SECRET,
    { expiresIn: CONFIG.AUTH.JWT_EXPIRACAO }
  );
  return token;
}

function validarToken(token) {
  try {
    const payload = jwt.verify(token, CONFIG.AUTH.JWT_SECRET);
    return payload;
  } catch (err) {
    return null;
  }
}

module.exports = { gerarToken, validarToken };

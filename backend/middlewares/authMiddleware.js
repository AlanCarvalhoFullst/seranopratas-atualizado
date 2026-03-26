const { validarToken } = require('../utils/tokenUtils');
function autenticarRequisicao(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) {
    return res.status(401).json({ erro: 'Token não fornecido' });
  }
  const partes = header.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ erro: 'Formato de token inválido' });
  }
  const token = partes[1];
  const payload = validarToken(token);
  if (!payload) {
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
  req.usuario = payload;
  next();
}
function exigirAdmin(req, res, next) {
  if (!req.usuario || req.usuario.tipo !== 'admin') {
    return res.status(403).json({ erro: 'Acesso restrito ao administrador' });
  }
  next();
}
module.exports = { autenticarRequisicao, exigirAdmin };
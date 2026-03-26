const db = require('../db');

class Endereco {
  static async listarPorUsuario(usuarioId) {
    const sql = 'SELECT * FROM enderecos WHERE usuario_id = ? ORDER BY principal DESC, criado_em DESC';
    const [rows] = await db.query(sql, [usuarioId]);
    return rows;
  }

  static async buscarPorIdParaUsuario(id, usuarioId) {
    const sql = 'SELECT * FROM enderecos WHERE id = ? AND usuario_id = ? LIMIT 1';
    const [rows] = await db.query(sql, [id, usuarioId]);
    return rows[0] || null;
  }

  static async criar({ usuario_id, apelido, rua, numero, complemento, bairro, cidade, estado, cep, pais, principal }) {
    const sql = `
      INSERT INTO enderecos (usuario_id, apelido, rua, numero, complemento, bairro, cidade, estado, cep, pais, principal)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      usuario_id,
      apelido || null,
      rua,
      numero,
      complemento || null,
      bairro,
      cidade,
      estado,
      cep,
      pais || 'Brasil',
      principal ? 1 : 0
    ];

    const [resultado] = await db.query(sql, params);
    const novo = await this.buscarPorIdParaUsuario(resultado.insertId, usuario_id);
    return novo;
  }

  static async atualizar(id, usuarioId, dados) {
    const { apelido, rua, numero, complemento, bairro, cidade, estado, cep, pais, principal } = dados;

    const sql = `
      UPDATE enderecos
      SET apelido = ?, rua = ?, numero = ?, complemento = ?, bairro = ?, cidade = ?, estado = ?, cep = ?, pais = ?, principal = ?
      WHERE id = ? AND usuario_id = ?
    `;
    const params = [
      apelido || null,
      rua,
      numero,
      complemento || null,
      bairro,
      cidade,
      estado,
      cep,
      pais || 'Brasil',
      principal ? 1 : 0,
      id,
      usuarioId
    ];

    await db.query(sql, params);
    return this.buscarPorIdParaUsuario(id, usuarioId);
  }

  static async remover(id, usuarioId) {
    const sql = 'DELETE FROM enderecos WHERE id = ? AND usuario_id = ?';
    await db.query(sql, [id, usuarioId]);
  }
}

module.exports = Endereco;

const db = require('../db');

class Produto {
  static async listar({ categoriaId } = {}) {
    let sql = 'SELECT * FROM produtos WHERE ativo = 1';
    const params = [];

    if (categoriaId) {
      sql += ' AND categoria_id = ?';
      params.push(categoriaId);
    }

    sql += ' ORDER BY criado_em DESC';

    const [rows] = await db.query(sql, params);
    return rows;
  }

  static async buscarPorId(id) {
    const sql = 'SELECT * FROM produtos WHERE id = ? AND ativo = 1 LIMIT 1';
    const [rows] = await db.query(sql, [id]);
    return rows[0] || null;
  }

  static async criar({ nome, descricao, preco, peso, estoque_atual, categoria_id }) {
    const sql = `
      INSERT INTO produtos (nome, descricao, preco, peso, estoque_atual, categoria_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [
      nome,
      descricao || null,
      preco,
      peso || 0,
      estoque_atual || 0,
      categoria_id || null
    ];

    const [resultado] = await db.query(sql, params);
    const novo = await this.buscarPorId(resultado.insertId);
    return novo;
  }

  static async desativarOuExcluir(id) {
    const sql = 'UPDATE produtos SET ativo = 0 WHERE id = ?';
    await db.query(sql, [id]);
  }

  static async reativar(id) {
  const sql = 'UPDATE produtos SET ativo = 1 WHERE id = ?';
  await db.query(sql, [id]);
}

}

module.exports = Produto;

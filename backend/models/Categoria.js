const db = require('../db');

class Categoria {
  static async listarTodas() {
    const sql = 'SELECT id, nome, slug FROM categorias ORDER BY nome';
    const [rows] = await db.query(sql);
    return rows;
  }
}

module.exports = Categoria;

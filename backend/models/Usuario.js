const db = require('../db');

class Usuario {
  static async buscarPorEmail(email) {
    const sql = 'SELECT * FROM usuarios WHERE email = ? LIMIT 1';
    const [rows] = await db.query(sql, [email]);
    return rows[0] || null;
  }

  static async buscarPorId(id) {
    const sql = 'SELECT * FROM usuarios WHERE id = ? LIMIT 1';
    const [rows] = await db.query(sql, [id]);
    return rows[0] || null;
  }

  static async criar({ nomeCompleto, email, senhaHash, telefone, cpf, tipo }) {
    const sql = `
      INSERT INTO usuarios (nome_completo, email, senha_hash, telefone, cpf, tipo)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [nomeCompleto, email, senhaHash, telefone, cpf, tipo];

    const [resultado] = await db.query(sql, params);

    const novoUsuario = await this.buscarPorId(resultado.insertId);
    return novoUsuario;
  }
}

module.exports = Usuario;

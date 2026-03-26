const db = require('../db');

class Pedido {
  static async criar({ usuario_id, endereco_entrega_id, status, valor_subtotal, valor_frete, valor_total, metodo_pagamento, referencia_pagamento }) {
    const sql = `
      INSERT INTO pedidos (usuario_id, endereco_entrega_id, status, valor_subtotal, valor_frete, valor_total, metodo_pagamento, referencia_pagamento)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      usuario_id,
      endereco_entrega_id,
      status,
      valor_subtotal,
      valor_frete,
      valor_total,
      metodo_pagamento,
      referencia_pagamento || null
    ];

    const [resultado] = await db.query(sql, params);
    return this.buscarPorId(resultado.insertId);
  }

  static async buscarPorId(id) {
    const sql = 'SELECT * FROM pedidos WHERE id = ? LIMIT 1';
    const [rows] = await db.query(sql, [id]);
    return rows[0] || null;
  }

  static async listarPorUsuario(usuarioId) {
    const sql = 'SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY criado_em DESC';
    const [rows] = await db.query(sql, [usuarioId]);
    return rows;
  }

  static async listarTodos() {
    const sql = 'SELECT * FROM pedidos ORDER BY criado_em DESC';
    const [rows] = await db.query(sql);
    return rows;
  }
}

module.exports = Pedido;

const db = require('../db');

class ItemPedido {
  static async criarVarios(pedidoId, itens) {
    const sql = `
      INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario, subtotal)
      VALUES ?
    `;

    const values = itens.map(item => [
      pedidoId,
      item.produto_id,
      item.quantidade,
      item.preco_unitario,
      item.subtotal
    ]);

    await db.query(sql, [values]);
  }

  static async listarPorPedido(pedidoId) {
    const sql = `
      SELECT ip.*, p.nome AS nome_produto
      FROM itens_pedido ip
      JOIN produtos p ON p.id = ip.produto_id
      WHERE ip.pedido_id = ?
    `;
    const [rows] = await db.query(sql, [pedidoId]);
    return rows;
  }
}

module.exports = ItemPedido;

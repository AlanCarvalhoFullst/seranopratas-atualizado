const Pedido = require('../models/Pedido');
const ItemPedido = require('../models/ItemPedido');

async function listar(req, res) {
  try {
    const pedidos = await Pedido.listarTodos();
    res.json(pedidos);
  } catch (err) {
    console.error('ERRO AO LISTAR PEDIDOS (ADMIN):', err);
    res.status(500).json({ erro: 'Erro ao listar pedidos' });
  }
}

async function detalhar(req, res) {
  try {
    const { id } = req.params;
    const pedido = await Pedido.buscarPorId(id);
    if (!pedido) {
      return res.status(404).json({ erro: 'Pedido não encontrado' });
    }
    const itens = await ItemPedido.listarPorPedido(pedido.id);
    res.json({ pedido, itens });
  } catch (err) {
    console.error('ERRO AO DETALHAR PEDIDO (ADMIN):', err);
    res.status(500).json({ erro: 'Erro ao buscar pedido' });
  }
}

module.exports = { listar, detalhar };

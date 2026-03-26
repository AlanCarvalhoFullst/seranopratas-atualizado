const Produto = require('../models/Produto');

async function listarProdutos(req, res) {
  try {
    const { categoriaId } = req.query;
    const produtos = await Produto.listar({ categoriaId });
    res.json(produtos);
  } catch (err) {
    console.error('ERRO AO LISTAR PRODUTOS:', err);
    res.status(500).json({ erro: 'Erro ao listar produtos' });
  }
}

async function detalharProduto(req, res) {
  try {
    const { id } = req.params;
    const produto = await Produto.buscarPorId(id);
    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json(produto);
  } catch (err) {
    console.error('ERRO AO DETALHAR PRODUTO:', err);
    res.status(500).json({ erro: 'Erro ao buscar produto' });
  }
}

module.exports = { listarProdutos, detalharProduto };

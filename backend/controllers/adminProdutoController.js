const Produto = require('../models/Produto');

async function listar(req, res) {
  try {
    const produtos = await Produto.listar({});
    res.json(produtos);
  } catch (err) {
    console.error('ERRO AO LISTAR PRODUTOS (ADMIN):', err);
    res.status(500).json({ erro: 'Erro ao listar produtos' });
  }
}

async function criar(req, res) {
  try {
    const dados = req.body; // nome, descricao, preco, peso, estoque_atual, categoria_id
    const novo = await Produto.criar(dados);
    res.status(201).json(novo);
  } catch (err) {
    console.error('ERRO AO CRIAR PRODUTO (ADMIN):', err);
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
}

async function excluir(req, res) {
  try {
    const { id } = req.params;
    await Produto.desativarOuExcluir(id);
    res.status(204).end();
  } catch (err) {
    console.error('ERRO AO EXCLUIR PRODUTO (ADMIN):', err);
    res.status(500).json({ erro: 'Erro ao excluir produto' });
  }
}

// por enquanto, só essas três
module.exports = { listar, criar, excluir };

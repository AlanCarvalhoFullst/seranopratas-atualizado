const Endereco = require('../models/Endereco');

async function listar(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const enderecos = await Endereco.listarPorUsuario(usuarioId);
    res.json(enderecos);
  } catch (err) {
    console.error('ERRO AO LISTAR ENDEREÇOS:', err);
    res.status(500).json({ erro: 'Erro ao listar endereços' });
  }
}

async function criar(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const dados = req.body;

    const novo = await Endereco.criar({
      usuario_id: usuarioId,
      ...dados
    });

    res.status(201).json(novo);
  } catch (err) {
    console.error('ERRO AO CRIAR ENDEREÇO:', err);
    res.status(500).json({ erro: 'Erro ao criar endereço' });
  }
}

async function atualizar(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;
    const dados = req.body;

    const existente = await Endereco.buscarPorIdParaUsuario(id, usuarioId);
    if (!existente) {
      return res.status(404).json({ erro: 'Endereço não encontrado' });
    }

    const atualizado = await Endereco.atualizar(id, usuarioId, dados);
    res.json(atualizado);
  } catch (err) {
    console.error('ERRO AO ATUALIZAR ENDEREÇO:', err);
    res.status(500).json({ erro: 'Erro ao atualizar endereço' });
  }
}

async function remover(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const existente = await Endereco.buscarPorIdParaUsuario(id, usuarioId);
    if (!existente) {
      return res.status(404).json({ erro: 'Endereço não encontrado' });
    }

    await Endereco.remover(id, usuarioId);
    res.status(204).end();
  } catch (err) {
    console.error('ERRO AO REMOVER ENDEREÇO:', err);
    res.status(500).json({ erro: 'Erro ao remover endereço' });
  }
}

module.exports = { listar, criar, atualizar, remover };

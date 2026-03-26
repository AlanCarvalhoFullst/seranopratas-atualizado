const express = require('express');
const router = express.Router();
const Categoria = require('../models/Categoria');

router.get('/', async (req, res) => {
  try {
    const categorias = await Categoria.listarTodas();
    res.json(categorias);
  } catch (err) {
    console.error('ERRO AO LISTAR CATEGORIAS:', err);
    res.status(500).json({ erro: 'Erro ao listar categorias' });
  }
});

module.exports = router;

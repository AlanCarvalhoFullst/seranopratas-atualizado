const express = require('express');
const router = express.Router();
const produtoController = require('../controllers/produtoController');

router.get('/', produtoController.listarProdutos);      // GET /produtos
router.get('/:id', produtoController.detalharProduto);  // GET /produtos/:id

module.exports = router;

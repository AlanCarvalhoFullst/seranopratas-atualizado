const express = require('express');
const router = express.Router();
const adminProdutoController = require('../controllers/adminProdutoController');

router.get('/', adminProdutoController.listar);
router.post('/', adminProdutoController.criar);
router.delete('/:id', adminProdutoController.excluir);


module.exports = router;

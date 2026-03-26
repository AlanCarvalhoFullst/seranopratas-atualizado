const express = require('express');
const router = express.Router();
const pedidoController = require('../controllers/pedidoController');

router.post('/checkout-simples', pedidoController.criarPedidoSimples);
router.get('/', pedidoController.listarMeusPedidos);
router.get('/:id', pedidoController.detalharMeuPedido);

module.exports = router;

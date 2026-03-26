const express = require('express');
const router = express.Router();
const adminPedidoController = require('../controllers/adminPedidoController');

router.get('/', adminPedidoController.listar);     // GET /admin/pedidos
router.get('/:id', adminPedidoController.detalhar); // GET /admin/pedidos/:id

module.exports = router;

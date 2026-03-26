const express = require('express');
const cors = require('cors');
const CONFIG = require('./config/config');

const authRoutes = require('./routes/authRoutes');
const produtoRoutes = require('./routes/produtosRoutes'); // confira nome do arquivo
const enderecoRoutes = require('./routes/enderecoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const freteRoutes = require('./routes/freteRoutes');
const adminProdutoRoutes = require('./routes/adminProdutoRoutes');
const adminPedidoRoutes = require('./routes/adminPedidoRoutes');
const { autenticarRequisicao, exigirAdmin } = require('./middlewares/authMiddleware');
const categoriaRoutes = require('./routes/categoriaRoutes');




const app = express();

app.use(cors());
app.use(express.json());

// rotas públicas
app.use('/auth', authRoutes);
app.use('/produtos', produtoRoutes);
app.use('/frete', freteRoutes);

// rotas que exigem usuário logado
app.use('/enderecos', autenticarRequisicao, enderecoRoutes);
app.use('/pedidos', autenticarRequisicao, pedidoRoutes);

// rotas admin (logado + admin)
app.use('/admin/produtos', autenticarRequisicao, exigirAdmin, adminProdutoRoutes);
app.use('/admin/pedidos', autenticarRequisicao, exigirAdmin, adminPedidoRoutes);

// rota de teste
app.get('/', (req, res) => {
  res.json({ mensagem: `API Serrano Pratas rodando` });

  // rota para categorias
  app.use('/categorias', categoriaRoutes);
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
});

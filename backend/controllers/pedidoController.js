const Pedido = require('../models/Pedido');
const ItemPedido = require('../models/ItemPedido');
const Produto = require('../models/Produto');
const Endereco = require('../models/Endereco');
const { calcularFreteSimples } = require('./freteController');


async function criarPedidoSimples(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const { itens, enderecoId, metodoPagamento } = req.body;
    // itens = [{ produtoId, quantidade }]

    if (!itens || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ erro: 'Carrinho vazio' });
    }

    const endereco = await Endereco.buscarPorIdParaUsuario(enderecoId, usuarioId);
    if (!endereco) {
      return res.status(400).json({ erro: 'Endereço inválido' });
    }

    // Validar itens e calcular subtotal
    let subtotal = 0;
    const itensDetalhados = [];

    for (const item of itens) {
      const produto = await Produto.buscarPorId(item.produtoId);
      if (!produto) {
        return res.status(400).json({ erro: `Produto ${item.produtoId} não encontrado` });
      }
      if (produto.estoque_atual < item.quantidade) {
        return res.status(400).json({ erro: `Estoque insuficiente para ${produto.nome}` });
      }

      const precoUnit = produto.preco;
      const subtotalItem = precoUnit * item.quantidade;
      subtotal += subtotalItem;

      itensDetalhados.push({
        produto_id: produto.id,
        quantidade: item.quantidade,
        preco_unitario: precoUnit,
        subtotal: subtotalItem
      });
    }

    // usar CEP do endereço para calcular frete real (simplificado)
    const { valorFrete, prazoDias } = calcularFreteSimples(endereco.cep, subtotal);
    const valorTotal = subtotal + valorFrete;

    // Criar pedido com status aguardando_pagamento (simulado)
    const pedido = await Pedido.criar({
      usuario_id: usuarioId,
      endereco_entrega_id: endereco.id,
      status: 'aguardando_pagamento',
      valor_subtotal: subtotal,
      valor_frete: valorFrete,
      valor_total: valorTotal,
      metodo_pagamento: metodoPagamento,
      referencia_pagamento: null
    });

    await ItemPedido.criarVarios(pedido.id, itensDetalhados);

    res.status(201).json({
    pedido,
     itens: itensDetalhados,
     frete: {
         valorFrete,
         prazoDias
    }
    });
  } catch (err) {
    console.error('ERRO AO CRIAR PEDIDO:', err);
    res.status(500).json({ erro: 'Erro ao criar pedido' });
  }
}

async function listarMeusPedidos(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const pedidos = await Pedido.listarPorUsuario(usuarioId);
    res.json(pedidos);
  } catch (err) {
    console.error('ERRO AO LISTAR PEDIDOS:', err);
    res.status(500).json({ erro: 'Erro ao listar pedidos' });
  }
}

async function detalharMeuPedido(req, res) {
  try {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    const pedido = await Pedido.buscarPorId(id);
    if (!pedido || pedido.usuario_id !== usuarioId) {
      return res.status(404).json({ erro: 'Pedido não encontrado' });
    }

    const itens = await ItemPedido.listarPorPedido(pedido.id);

    res.json({ pedido, itens });
  } catch (err) {
    console.error('ERRO AO DETALHAR PEDIDO:', err);
    res.status(500).json({ erro: 'Erro ao buscar pedido' });
  }
}

module.exports = { criarPedidoSimples, listarMeusPedidos, detalharMeuPedido };

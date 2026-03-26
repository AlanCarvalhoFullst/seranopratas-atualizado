const Produto = require('../models/Produto');

function calcularFreteSimples(cepDestino, subtotal) {
  const cepNum = cepDestino.replace(/\D/g, '');
  let valorFrete = 0;
  let prazoDias = 5;

  if (subtotal >= 300) {
    valorFrete = 0;
    prazoDias = 5;
  } else {
    const primeiros2 = cepNum.slice(0, 2);

    if (['01','02','03','04','05','06','07','08','09'].includes(primeiros2)) {
      valorFrete = 15.0;
      prazoDias = 3;
    } else if (['20','21','22','23','24'].includes(primeiros2)) {
      valorFrete = 20.0;
      prazoDias = 4;
    } else {
      valorFrete = 25.0;
      prazoDias = 7;
    }
  }

  return { valorFrete, prazoDias };
}

async function calcularFrete(req, res) {
  try {
    const { cepDestino, itens } = req.body;

    if (!cepDestino || !itens || !Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ erro: 'CEP e itens são obrigatórios' });
    }

    let subtotal = 0;

    for (const item of itens) {
      const produto = await Produto.buscarPorId(item.produtoId);
      if (!produto) {
        return res.status(400).json({ erro: `Produto ${item.produtoId} não encontrado` });
      }
      subtotal += produto.preco * item.quantidade;
    }

    const { valorFrete, prazoDias } = calcularFreteSimples(cepDestino, subtotal);

    res.json({
      cepDestino,
      subtotal,
      valorFrete,
      prazoDias
    });
  } catch (err) {
    console.error('ERRO AO CALCULAR FRETE:', err);
    res.status(500).json({ erro: 'Erro ao calcular frete' });
  }
}

module.exports = { calcularFrete, calcularFreteSimples };


const Usuario = require('../models/Usuario');
const { gerarHashSenha, compararSenha } = require('../utils/senhaUtils');
const { gerarToken } = require('../utils/tokenUtils');

async function cadastrar(req, res) {
  try {
    const { nome, email, senha, telefone, cpf } = req.body;

    if (!cpf) {
      return res.status(400).json({ erro: 'CPF é obrigatório' });
    }
    const cpfLimpo = cpf.replace(/\D/g, '');
    if (cpfLimpo.length !== 11) {
      return res.status(400).json({ erro: 'CPF inválido' });
    }

    const existente = await Usuario.buscarPorEmail(email);
    if (existente) {
      return res.status(400).json({ erro: 'E-mail já cadastrado' });
    }

    if (!senha || senha.length < 8) {
      return res.status(400).json({ erro: 'Senha deve ter pelo menos 8 caracteres' });
    }

    const temMaiuscula = /[A-Z]/.test(senha);
    const temSimbolo = /[^a-zA-Z0-9]/.test(senha);

    if (!temMaiuscula || !temSimbolo) {
      return res.status(400).json({
        erro: 'Senha deve ter pelo menos uma letra maiúscula e um símbolo (ex: ! @ # $ % & *)'
      });
    }

    const senhaHash = await gerarHashSenha(senha);

    const usuario = await Usuario.criar({
      nomeCompleto: nome,
      email,
      senhaHash,
      telefone,
      cpf: cpfLimpo,
      tipo: 'cliente'
    });

    const token = gerarToken({ id: usuario.id, tipo: usuario.tipo });

    res.status(201).json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nomeCompleto,
        email: usuario.email,
        telefone: usuario.telefone,
        cpf: usuario.cpf,
        tipo: usuario.tipo
      }
    });
  } catch (err) {
    console.error('ERRO NO CADASTRO', err);
    res.status(500).json({ erro: 'Erro ao cadastrar usuário' });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;

    const usuario = await Usuario.buscarPorEmail(email);
    if (!usuario) {
      return res.status(400).json({ erro: 'Usuário não encontrado' });
    }

    const ok = await compararSenha(senha, usuario.senha_hash);
    if (!ok) {
      return res.status(400).json({ erro: 'Senha inválida' });
    }

    const token = gerarToken({ id: usuario.id, tipo: usuario.tipo });

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nomeCompleto || usuario.nome_completo,
        email: usuario.email,
        telefone: usuario.telefone,
        cpf: usuario.cpf,
        tipo: usuario.tipo
      }
    });
  } catch (err) {
    console.error('ERRO NO LOGIN:', err);
    res.status(500).json({ erro: 'Erro ao fazer login' });
  }
}

module.exports = { cadastrar, login };

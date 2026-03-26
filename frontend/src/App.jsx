import { useCallback, useEffect, useState } from 'react';
import Header from './Header';
import './index.css';
import './App.css';

function App() {
  const [paginaAtual, setPaginaAtual] = useState('home');
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [enderecos, setEnderecos] = useState([]);
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => {
    async function carregarProdutos() {
      try {
        const resposta = await fetch('http://localhost:3000/produtos');
        if (!resposta.ok) throw new Error('Erro ao buscar produtos');
        const dados = await resposta.json();
        setProdutos(dados);
      } catch (e) {
        setErro(e.message);
      } finally {
        setCarregando(false);
      }
    }

    const tokenSalvo = localStorage.getItem('token');
    const usuarioSalvo = localStorage.getItem('usuario');
    if (tokenSalvo && usuarioSalvo) {
      setToken(tokenSalvo);
      setUsuario(JSON.parse(usuarioSalvo));
    }

    carregarProdutos();
  }, []);

  useEffect(() => {
    if (!token) return;
    if (paginaAtual === 'enderecos') carregarEnderecos();
    if (paginaAtual === 'pedidos') carregarPedidos();
    if (paginaAtual === 'admin-produtos' && usuario?.tipo === 'admin') carregarProdutosAdmin();
  }, [paginaAtual, token, usuario, carregarEnderecos, carregarPedidos, carregarProdutosAdmin]);

  async function handleLogin(email, senha) {
    try {
      const resp = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao fazer login');

      setToken(dados.token);
      setUsuario(dados.usuario);
      localStorage.setItem('token', dados.token);
      localStorage.setItem('usuario', JSON.stringify(dados.usuario));
      setPaginaAtual('home');
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleCadastro(dados) {
    try {
      const resp = await fetch('http://localhost:3000/auth/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      const resultado = await resp.json();
      if (!resp.ok) throw new Error(resultado.erro || 'Erro ao cadastrar');

      setToken(resultado.token);
      setUsuario(resultado.usuario);
      localStorage.setItem('token', resultado.token);
      localStorage.setItem('usuario', JSON.stringify(resultado.usuario));
      setPaginaAtual('home');
    } catch (e) {
      alert(e.message);
    }
  }

  function handleLogout() {
    setToken(null);
    setUsuario(null);
    setEnderecos([]);
    setPedidos([]);
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setPaginaAtual('home');
  }

  const carregarEnderecos = useCallback(async () => {
    try {
      const resp = await fetch('http://localhost:3000/enderecos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao carregar endereços');
      setEnderecos(dados);
    } catch (e) {
      alert(e.message);
    }
  }, [token]);

  const carregarPedidos = useCallback(async () => {
    try {
      const resp = await fetch('http://localhost:3000/pedidos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao carregar pedidos');
      setPedidos(dados);
    } catch (e) {
      alert(e.message);
    }
  }, [token]);

  const carregarProdutosAdmin = useCallback(async () => {
    try {
      const resp = await fetch('http://localhost:3000/admin/produtos', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao carregar produtos (admin)');
      setProdutos(dados);
    } catch (e) {
      alert(e.message);
    }
  }, [token]);

  async function criarProdutoAdmin(dadosProduto) {
    try {
      const resp = await fetch('http://localhost:3000/admin/produtos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dadosProduto)
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao criar produto');
      await carregarProdutosAdmin();
    } catch (e) {
      alert(e.message);
    }
  }

  async function excluirProdutoAdmin(id) {
    try {
      const resp = await fetch(`http://localhost:3000/admin/produtos/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!resp.ok) {
        const dados = await resp.json().catch(() => ({}));
        throw new Error(dados.erro || 'Erro ao excluir produto');
      }
      await carregarProdutosAdmin();
    } catch (e) {
      alert(e.message);
    }
  }

  function renderConteudo() {
    if (carregando) return <div className="app-main">Carregando produtos...</div>;
    if (erro) return <div className="app-main">Erro: {erro}</div>;

    if (paginaAtual === 'login') return <TelaLogin onLogin={handleLogin} />;
    if (paginaAtual === 'cadastro') return <TelaCadastro onCadastro={handleCadastro} />;

    if (paginaAtual === 'enderecos') {
      if (!usuario) return <div className="app-main">Você precisa estar logado.</div>;
      return <TelaEnderecos enderecos={enderecos} onRecarregar={carregarEnderecos} token={token} />;
    }

    if (paginaAtual === 'pedidos') {
      if (!usuario) return <div className="app-main">Você precisa estar logado.</div>;
      return <TelaPedidos pedidos={pedidos} />;
    }

    if (paginaAtual === 'admin-produtos') {
      if (!usuario || usuario.tipo !== 'admin') {
        return <div className="app-main">Acesso restrito ao administrador.</div>;
      }
      return (
        <TelaAdminProdutos
          produtos={produtos}
          onCriarProduto={criarProdutoAdmin}
          onExcluirProduto={excluirProdutoAdmin}
        />
      );
    }

    if (paginaAtual === 'home' || paginaAtual === 'produtos') {
      return (
        <div className="app-main">
          <h1>{paginaAtual === 'home' ? 'Destaques Serrano Pratas' : 'Todos os produtos'}</h1>
          {produtos.length === 0 ? (
            <p>Nenhum produto cadastrado.</p>
          ) : (
            <div className="produtos-grid">
              {produtos.map((produto) => (
                <div key={produto.id} className="produto-card">
                  <h2>{produto.nome}</h2>
                  <p className="produto-descricao">{produto.descricao || 'Sem descrição'}</p>
                  <p className="produto-preco">R$ {Number(produto.preco).toFixed(2)}</p>
                  <p className="produto-estoque">Estoque: {produto.estoque_atual}</p>
                  <button className="btn-primary">Ver detalhes</button>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  return (
    <div>
      <Header onNavigate={setPaginaAtual} usuario={usuario} onLogout={handleLogout} />
      {renderConteudo()}
    </div>
  );
}

/* TELAS AUXILIARES – agora usando app-main e form-container */

function TelaLogin({ onLogin }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onLogin(email, senha);
  }

  return (
    <div className="app-main">
      <div className="form-container">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input placeholder="Senha" type="password" value={senha} onChange={e => setSenha(e.target.value)} required />
          <button className="btn-primary" type="submit">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}

function TelaCadastro({ onCadastro }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onCadastro({ nome, email, senha, telefone, cpf });
  }

  return (
    <div className="app-main">
      <div className="form-container">
        <h1>Cadastro</h1>
        <form onSubmit={handleSubmit}>
          <input placeholder="Nome completo" value={nome} onChange={e => setNome(e.target.value)} required />
          <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input placeholder="Telefone" value={telefone} onChange={e => setTelefone(e.target.value)} />
          <input placeholder="CPF" value={cpf} onChange={e => setCpf(e.target.value)} required />
          <input placeholder="Senha" type="password" value={senha} onChange={e => setSenha(e.target.value)} required />
          <small>Min. 8 caracteres, 1 maiúscula, 1 símbolo</small>
          <button className="btn-primary" type="submit">
            Cadastrar
          </button>
        </form>
      </div>
    </div>
  );
}

function TelaEnderecos({ enderecos, onRecarregar, token }) {
  const [form, setForm] = useState({
    apelido: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    cep: '',
    pais: 'Brasil',
    principal: false
  });
  const [buscandoCep, setBuscandoCep] = useState(false);

  function formatarCep(valor) {
    const apenas_numeros = valor.replace(/\D/g, '');
    if (apenas_numeros.length > 5) {
      return apenas_numeros.substring(0, 5) + '-' + apenas_numeros.substring(5, 8);
    }
    return apenas_numeros;
  }

  async function buscarCep(cepValor) {
    if (cepValor.length < 8) return;
    setBuscandoCep(true);
    try {
      const cepLimpo = cepValor.replace(/\D/g, '');
      const resp = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await resp.json();
      if (!dados.erro) {
        setForm(prev => ({
          ...prev,
          rua: dados.logradouro || '',
          bairro: dados.bairro || '',
          cidade: dados.localidade || '',
          estado: dados.uf || ''
        }));
      }
    } catch (e) {
      console.error('Erro ao buscar CEP:', e);
    } finally {
      setBuscandoCep(false);
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    if (name === 'cep') {
      const formatado = formatarCep(value);
      setForm(prev => ({ ...prev, [name]: formatado }));
      if (formatado.length === 9) buscarCep(formatado);
    } else {
      setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const resp = await fetch('http://localhost:3000/enderecos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro || 'Erro ao salvar endereço');
      onRecarregar();
      setForm({
        apelido: '',
        rua: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        estado: '',
        cep: '',
        pais: 'Brasil',
        principal: false
      });
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="app-main">
      <h1>Meus endereços</h1>
      {enderecos.length === 0 ? (
        <p>Nenhum endereço cadastrado.</p>
      ) : (
        <ul className="lista-simples">
          {enderecos.map(e => (
            <li key={e.id}>
              <strong>{e.apelido || 'Endereço'}</strong> – {e.rua}, {e.numero} – {e.cidade}/{e.estado} – CEP {e.cep}{' '}
              {e.principal ? '(Principal)' : ''}
            </li>
          ))}
        </ul>
      )}

      <div className="form-container">
        <h2>Novo endereço</h2>
        <form onSubmit={handleSubmit}>
          <input name="apelido" placeholder="Apelido (Casa, Trabalho...)" value={form.apelido} onChange={handleChange} />
          <input name="cep" placeholder="CEP" value={form.cep} onChange={handleChange} required />
          {buscandoCep && <small>Buscando CEP...</small>}
          <input name="rua" placeholder="Rua" value={form.rua} onChange={handleChange} required />
          <input name="numero" placeholder="Número" value={form.numero} onChange={handleChange} required />
          <input name="complemento" placeholder="Complemento" value={form.complemento} onChange={handleChange} />
          <input name="bairro" placeholder="Bairro" value={form.bairro} onChange={handleChange} required />
          <input name="cidade" placeholder="Cidade" value={form.cidade} onChange={handleChange} required />
          <input name="estado" placeholder="Estado (UF)" value={form.estado} onChange={handleChange} required />
          <label>
            <input type="checkbox" name="principal" checked={form.principal} onChange={handleChange} /> Endereço principal
          </label>
          <button className="btn-primary" type="submit">
            Salvar endereço
          </button>
        </form>
      </div>
    </div>
  );
}

function TelaPedidos({ pedidos }) {
  return (
    <div className="app-main">
      <h1>Meus pedidos</h1>
      {pedidos.length === 0 ? (
        <p>Você ainda não fez nenhum pedido.</p>
      ) : (
        <ul className="lista-simples">
          {pedidos.map(p => (
            <li key={p.id}>
              Pedido #{p.id} – {p.status} – Total: R$ {Number(p.valor_total).toFixed(2)} – Feito em{' '}
              {new Date(p.criado_em).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TelaAdminProdutos({ produtos, onCriarProduto, onExcluirProduto }) {
  const [form, setForm] = useState({
    nome: '',
    descricao: '',
    preco: '',
    peso: '',
    estoque_atual: '',
    categoria_id: ''
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const dados = {
      nome: form.nome,
      descricao: form.descricao,
      preco: parseFloat(form.preco),
      peso: parseFloat(form.peso) || 0,
      estoque_atual: parseInt(form.estoque_atual || '0', 10),
      categoria_id: form.categoria_id ? parseInt(form.categoria_id, 10) : null
    };
    onCriarProduto(dados);
    setForm({
      nome: '',
      descricao: '',
      preco: '',
      peso: '',
      estoque_atual: '',
      categoria_id: ''
    });
  }

  return (
    <div className="app-main">
      <h1>Admin - Produtos</h1>

      <h2>Produtos cadastrados</h2>
      {produtos.length === 0 ? (
        <p>Nenhum produto encontrado.</p>
      ) : (
        <ul className="lista-simples">
          {produtos.map(p => (
            <li key={p.id}>
              #{p.id} - {p.nome} – R$ {Number(p.preco).toFixed(2)} – Estoque: {p.estoque_atual}{' '}
              <button
                onClick={() => {
                  if (window.confirm(`Tem certeza que deseja excluir o produto "${p.nome}"?`)) {
                    onExcluirProduto(p.id);
                  }
                }}
                style={{
                  marginLeft: 8,
                  padding: '2px 6px',
                  backgroundColor: '#b91c1c',
                  color: '#fff',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                Excluir
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="form-container">
        <h2>Novo produto</h2>
        <form onSubmit={handleSubmit}>
          <input name="nome" placeholder="Nome" value={form.nome} onChange={handleChange} required />
          <textarea name="descricao" placeholder="Descrição" value={form.descricao} onChange={handleChange} />
          <input name="preco" placeholder="Preço" value={form.preco} onChange={handleChange} required />
          <input name="peso" placeholder="Peso (kg ou g)" value={form.peso} onChange={handleChange} />
          <input name="estoque_atual" placeholder="Estoque" value={form.estoque_atual} onChange={handleChange} required />
          <input name="categoria_id" placeholder="ID da categoria (opcional)" value={form.categoria_id} onChange={handleChange} />
          <button className="btn-primary" type="submit">
            Salvar produto
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;

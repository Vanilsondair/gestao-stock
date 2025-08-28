const db = require('../db');

const { buildListQuery } = require('../utils/pagination'); 

exports.listarProdutos = async (req, res, next) => {
  try {
    // base sem WHERE
    const base = `
      SELECT p.id, p.nome, p.quantidade, p.preco, p.fornecedor, p.categoria_id, p.deletado,
             c.nome AS categoria_nome
      FROM produtos p
      LEFT JOIN categorias c ON c.id = p.categoria_id
    `;

    // Usamos o utilitário para q/paginação/ordem
    const cfg = buildListQuery({
      baseSql: base,
      searchableCols: ['p.nome', 'c.nome', 'p.fornecedor'],
      allowedSortCols: ['p.id', 'p.nome', 'p.quantidade', 'p.preco', 'c.nome'],
      defaultSort: 'p.id DESC',
      query: req.query
    });

    // Forçar listar apenas não deletados adicionando manualmente a cláusula
    // Inserimos "WHERE p.deletado = 0" no final, antes de ORDER BY.
    // Como buildListQuery já constrói WHERE para q, vamos ajustar pós-processando as strings:
    // Troca " FROM ("... não, mais simples: acrescente à mão p.deletado=0 no where, replicando lógica:
    // Estratégia: interceptar antes de executar.

    // Reconstrói os SQLs incluindo a condição p.deletado=0
    const whereExtra = 'p.deletado = 0';
    const dataSql = cfg.dataSql.replace(' ORDER BY', ` AND ${whereExtra} ORDER BY`);
    const countSql = cfg.countSql.replace(')) t', ` AND ${whereExtra})) t`);

    const [countArr] = await db.query(countSql, cfg.paramsCount);
    const total = countArr[0]?.total || 0;

    const [rows] = await db.query(dataSql, cfg.paramsData);

    res.json({
      page: cfg.page,
      limit: cfg.limit,
      sort: cfg.orderBy,
      total,
      data: rows
    });
  } catch (e) { next(e); }
};


// Buscar um produto por ID
exports.buscarProduto = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM produtos WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Produto não encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar produto' });
    }
};

// Criar produto
exports.criarProduto = async (req, res) => {
    const { nome, categoria_id, quantidade, preco, fornecedor } = req.body;
    console.log('Recebido no POST:', req.body);
    try {
        const [result] = await db.query(
            'INSERT INTO produtos (nome, categoria_id, quantidade, preco, fornecedor) VALUES (?, ?, ?, ?, ?)',
            [nome, categoria_id, quantidade, preco, fornecedor]
        );
        res.status(201).json({ message: 'Produto criado com sucesso', id: result.insertId });
    } catch (err) {
        console.log('Erro do MySQL:', err);
        res.status(500).json({ error: 'Erro ao criar produto' });
    }
};


// Actualizar produto
exports.atualizarProduto = async (req, res) => {
    const { nome, categoria_id, quantidade, preco, fornecedor } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE produtos SET nome=?, categoria_id=?, quantidade=?, preco=?, fornecedor=? WHERE id=?',
            [nome, categoria_id, quantidade, preco, fornecedor, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Produto não encontrado' });
        }

        res.json({ message: 'Produto atualizado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
};

// Deletar produto
exports.deletarProduto = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM produtos WHERE id=?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Produto não encontrado' });
        }

        res.json({ message: 'Produto deletado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao deletar produto' });
    }
};

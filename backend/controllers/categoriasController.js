const db = require('../db');

// Listar todas

const { buildListQuery } = require('../utils/pagination');

exports.listarCategorias = async (req, res, next) => {
  try {
    const base = `SELECT id, nome FROM categorias`;
    const cfg = buildListQuery({
      baseSql: base,
      searchableCols: ['nome'],
      allowedSortCols: ['id', 'nome'],
      defaultSort: 'id DESC',
      query: req.query
    });

    const [countArr] = await db.query(cfg.countSql, cfg.paramsCount);
    const total = countArr[0]?.total || 0;

    const [rows] = await db.query(cfg.dataSql, cfg.paramsData);

    res.json({
      page: cfg.page,
      limit: cfg.limit,
      sort: cfg.orderBy,
      total,
      data: rows
    });
  } catch (e) { next(e); }
};


// Buscar por ID
exports.buscarCategoria = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM categorias WHERE id=?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar categoria' });
    }
};

// Criar nova
exports.criarCategoria = async (req, res) => {
    const { nome } = req.body;
    try {
        const [result] = await db.query('INSERT INTO categorias (nome) VALUES (?)', [nome]);
        res.status(201).json({ message: 'Categoria criada com sucesso', id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao criar categoria' });
    }
};

// Atualizar
exports.atualizarCategoria = async (req, res) => {
    const { nome } = req.body;
    try {
        const [result] = await db.query('UPDATE categorias SET nome=? WHERE id=?', [nome, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.json({ message: 'Categoria atualizada com sucesso' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao atualizar categoria' });
    }
};

// Deletar
exports.deletarCategoria = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM categorias WHERE id=?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Categoria não encontrada' });
        res.json({ message: 'Categoria deletada com sucesso' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao deletar categoria' });
    }
};

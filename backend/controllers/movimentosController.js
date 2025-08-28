const db = require('../db');
const { buildListQuery } = require('../utils/pagination');

// =========================
// LISTAR
// =========================
exports.listarMovimentos = async (req, res, next) => {
  try {
    const base = `
      SELECT m.id, m.tipo, m.quantidade, m.data_movimento,
             p.nome AS produto, p.id AS produto_id,
             u.nome AS usuario, u.id AS usuario_id
      FROM movimentos m
      JOIN produtos p ON m.produto_id = p.id
      JOIN usuarios u ON m.usuario_id = u.id
    `;

    const cfg = buildListQuery({
      baseSql: base,
      searchableCols: ['p.nome', 'u.nome', 'm.tipo'],
      allowedSortCols: ['m.id', 'm.data_movimento', 'm.quantidade', 'p.nome', 'u.nome'],
      defaultSort: 'm.data_movimento DESC',
      query: req.query
    });

    const paramsWhere = [];
    let filterSql = '';

    if (req.query.produto_id) {
      filterSql += (filterSql ? ' AND' : ' WHERE') + ' m.produto_id = ?';
      paramsWhere.push(req.query.produto_id);
    }
    if (req.query.usuario_id) {
      filterSql += (filterSql ? ' AND' : ' WHERE') + ' m.usuario_id = ?';
      paramsWhere.push(req.query.usuario_id);
    }
    if (req.query.inicio && req.query.fim) {
      filterSql += (filterSql ? ' AND' : ' WHERE') + ' m.data_movimento BETWEEN ? AND ?';
      paramsWhere.push(req.query.inicio, req.query.fim);
    }

    const dataSql = cfg.dataSql.replace(' ORDER BY', `${filterSql} ORDER BY`);
    const countSql = cfg.countSql.replace(')) t', `${filterSql})) t`);

    const [countArr] = await db.query(countSql, [...cfg.paramsCount, ...paramsWhere]);
    const total = countArr[0]?.total || 0;

    const [rows] = await db.query(
      dataSql,
      [...cfg.paramsData.slice(0, -2), ...paramsWhere, ...cfg.paramsData.slice(-2)]
    );

    res.json({ page: cfg.page, limit: cfg.limit, sort: cfg.orderBy, total, data: rows });
  } catch (e) { next(e); }
};

// =========================
// BUSCAR POR ID
// =========================
exports.buscarMovimento = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT m.id, m.tipo, m.quantidade, m.data_movimento, 
             p.nome AS produto, u.nome AS usuario
      FROM movimentos m
      JOIN produtos p ON m.produto_id = p.id
      JOIN usuarios u ON m.usuario_id = u.id
      WHERE m.id = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ message: 'Movimento não encontrado' });
    res.json(rows[0]);
  } catch (err) { next(err); }
};

// =========================
// CRIAR MOVIMENTO (com transação + idempotência)
// =========================
exports.criarMovimento = async (req, res, next) => {
  const { produto_id, tipo, quantidade, request_id } = req.body;
  const usuario_id = req.usuario.id; // JWT

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Idempotência simples: evita duplicar movimentos no mesmo request
    if (request_id) {
      const [dup] = await conn.query(
        'SELECT id FROM movimentos WHERE request_id=?',
        [request_id]
      );
      if (dup.length > 0) {
        await conn.rollback();
        return res.status(200).json({ message: 'Movimento já processado', id: dup[0].id });
      }
    }

    // Bloqueia o produto até fim da transação
    const [produtoRows] = await conn.query('SELECT * FROM produtos WHERE id=? FOR UPDATE', [produto_id]);
    if (produtoRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Produto não encontrado' });
    }

    const produto = produtoRows[0];
    let novaQuantidade = produto.quantidade;

    if (tipo === 'entrada') {
      novaQuantidade += quantidade;
    } else if (tipo === 'saida') {
      if (produto.quantidade < quantidade) {
        await conn.rollback();
        return res.status(400).json({ message: 'Stock insuficiente' });
      }
      novaQuantidade -= quantidade;
    } else {
      await conn.rollback();
      return res.status(400).json({ message: 'Tipo inválido (use "entrada" ou "saida")' });
    }

    // Inserir movimento
    const [result] = await conn.query(
      'INSERT INTO movimentos (produto_id, usuario_id, tipo, quantidade, request_id) VALUES (?, ?, ?, ?, ?)',
      [produto_id, usuario_id, tipo, quantidade, request_id || null]
    );

    // Atualizar estoque
    await conn.query('UPDATE produtos SET quantidade=? WHERE id=?', [novaQuantidade, produto_id]);

    await conn.commit();
    res.status(201).json({ message: 'Movimento registrado com sucesso', id: result.insertId });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

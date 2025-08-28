const db = require('../db');

// Produtos com stock baixo
exports.stockBaixo = async (req, res) => {
  const limite = parseInt(req.query.limite) || 5;
  try {
    const [rows] = await db.query(
      'SELECT id, nome, quantidade FROM produtos WHERE quantidade < ? ORDER BY quantidade ASC',
      [limite]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar produtos com stock baixo' });
  }
};


// Histórico de movimentos (com filtros opcionais)
exports.historicoMovimentos = async (req, res) => {
    const { produto_id, usuario_id, inicio, fim } = req.query;

    let sql = `
        SELECT m.id, m.tipo, m.quantidade, m.data_movimento,
               p.nome AS produto, u.nome AS usuario
        FROM movimentos m
        JOIN produtos p ON m.produto_id = p.id
        JOIN usuarios u ON m.usuario_id = u.id
        WHERE 1=1
    `;
    const params = [];

    if (produto_id) {
        sql += ' AND m.produto_id = ?';
        params.push(produto_id);
    }
    if (usuario_id) {
        sql += ' AND m.usuario_id = ?';
        params.push(usuario_id);
    }
    if (inicio && fim) {
        sql += ' AND m.data_movimento BETWEEN ? AND ?';
        params.push(inicio, fim);
    }

    sql += ' ORDER BY m.data_movimento DESC';

    try {
        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar histórico de movimentos' });
    }
};

// Valor total do stock
exports.valorTotalStock = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT SUM(quantidade * preco) AS valor_total FROM produtos'
        );
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao calcular valor total do stock' });
    }
};

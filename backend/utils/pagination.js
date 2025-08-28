// utils/pagination.js
/**
 * Constrói SQL de listagem com paginação, busca e ordenação segura.
 * - page/limit: paginação
 * - q: busca LIKE em colunas especificadas
 * - sort: "coluna ASC|DESC" (apenas colunas whitelisted)
 */
function sanitizeSort(sort, allowedSortCols, defaultSort) {
  if (!sort) return defaultSort;
  // Formatos aceitos: "coluna", "coluna ASC", "coluna DESC"
  let [col, dir] = String(sort).trim().split(/\s+/);
  dir = (dir || 'ASC').toUpperCase();
  if (!['ASC', 'DESC'].includes(dir)) dir = 'ASC';

  // Valida coluna
  if (!allowedSortCols.includes(col)) {
    return defaultSort;
  }
  return `${col} ${dir}`;
}

function buildListQuery({ baseSql, searchableCols = [], allowedSortCols = [], defaultSort = 'id DESC', query }) {
  const page = Math.max(parseInt(query.page || '1', 10), 1);
  const limit = Math.min(Math.max(parseInt(query.limit || '20', 10), 1), 100);
  const offset = (page - 1) * limit;

  const where = [];
  const params = [];

  // Busca simples (q)
  const q = (query.q || '').trim();
  if (q && searchableCols.length) {
    const like = `%${q}%`;
    where.push('(' + searchableCols.map(c => `${c} LIKE ?`).join(' OR ') + ')');
    searchableCols.forEach(() => params.push(like));
  }

  const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const orderBy = sanitizeSort(query.sort, allowedSortCols, defaultSort);

  const dataSql = `${baseSql} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) AS total FROM (${baseSql} ${whereSql}) t`;

  return {
    dataSql,
    countSql,
    paramsData: [...params, limit, offset],
    paramsCount: params,
    page,
    limit,
    orderBy
  };
}

module.exports = { buildListQuery, sanitizeSort };

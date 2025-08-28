// validators/commonSchemas.js
const { z } = require('zod');

const paginationQuery = z.object({
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  q: z.string().optional(),
  sort: z.string().optional() // validaremos a coluna no utilitário (whitelist)
});

module.exports = { paginationQuery };

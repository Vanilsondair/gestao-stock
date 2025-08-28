// validators/categoriasSchemas.js
const { z } = require('zod');
const { paginationQuery } = require('./commonSchemas');

exports.listarCategoriasSchema = z.object({
  body: z.any(),
  params: z.any(),
  query: paginationQuery
});

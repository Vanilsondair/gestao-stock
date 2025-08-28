


// validators/movimentosSchemas.js
const { z } = require('zod');
const { paginationQuery } = require('./commonSchemas');

exports.listarMovimentosSchema = z.object({
  body: z.any(),
  params: z.any(),
  query: paginationQuery.extend({
    produto_id: z.string().regex(/^\d+$/).optional(),
    usuario_id: z.string().regex(/^\d+$/).optional(),
    inicio: z.string().optional(), // YYYY-MM-DD hh:mm:ss
    fim: z.string().optional()
  })
});



exports.criarMovimentoSchema = z.object({
  body: z.object({
    produto_id: z.number().int({ message: 'produto_id inválido' }),
    tipo: z.enum(['entrada','saida'], { message: 'Tipo deve ser entrada ou saida' }),
    quantidade: z.number().int().positive('Quantidade deve ser > 0')
  }),
  query: z.any(),
  params: z.any()
});

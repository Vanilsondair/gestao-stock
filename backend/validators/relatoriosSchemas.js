const { z } = require('zod');

exports.stockBaixoSchema = z.object({
  body: z.any(),
  params: z.any(),
  query: z.object({
    limite: z.string().regex(/^\d+$/).optional()
  })
});

exports.historicoMovimentosSchema = z.object({
  body: z.any(),
  params: z.any(),
  query: z.object({
    produto_id: z.string().regex(/^\d+$/).optional(),
    usuario_id: z.string().regex(/^\d+$/).optional(),
    inicio: z.string().datetime().optional(),
    fim: z.string().datetime().optional()
  })
});

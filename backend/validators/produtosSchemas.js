const { z } = require('zod');

const { paginationQuery } = require('./commonSchemas');

exports.listarProdutosSchema = z.object({
  body: z.any(),
  params: z.any(),
  query: paginationQuery
});

exports.buscarProdutoSchema = z.object({
  body: z.any(),
  query: z.any(),
  params: z.object({ id: z.string().regex(/^\d+$/) })
});

exports.criarProdutoSchema = z.object({
  body: z.object({
    nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
    categoria_id: z.number().int().optional(),
    quantidade: z.number().int().min(0, 'Quantidade não pode ser negativa').default(0),
    preco: z.number().nonnegative('Preço deve ser >= 0'),
    fornecedor: z.string().optional()
  }),
  query: z.any(),
  params: z.any()
});

exports.atualizarProdutoSchema = z.object({
  body: z.object({
    nome: z.string().min(2).optional(),
    categoria_id: z.number().int().optional(),
    quantidade: z.number().int().min(0).optional(),
    preco: z.number().nonnegative().optional(),
    fornecedor: z.string().optional()
  }).refine(obj => Object.keys(obj).length > 0, 'Forneça ao menos um campo para atualizar'),
  query: z.any(),
  params: z.object({ id: z.string().regex(/^\d+$/, 'id inválido') })
});

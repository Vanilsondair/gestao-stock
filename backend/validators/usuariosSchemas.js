const { z } = require('zod');

exports.registrarSchema = z.object({
  body: z.object({
    nome: z.string().min(2),
    email: z.string().email(),
    senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
    cargo: z.enum(['admin','gerente','estoquista','funcionario']).optional().default('funcionario'),
    role: z.enum(['admin','usuario']).optional().default('usuario')
  }),
  query: z.any(),
  params: z.any()
});

exports.loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    senha: z.string().min(1, 'Senha obrigatória')
  }),
  query: z.any(),
  params: z.any()
});

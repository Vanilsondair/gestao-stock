const express = require('express');
const router = express.Router();
const controller = require('../controllers/movimentosController');
const { autenticar, autorizar } = require('../middleware/auth'); // 👈 já importa o autorizar
const validate = require('../middleware/validate');
const { listarMovimentosSchema, criarMovimentoSchema } = require('../validators/movimentosSchemas');


// 🔹 Listar todos movimentos → admin, gerente, estoquista
router.get('/', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  validate(listarMovimentosSchema), 
  controller.listarMovimentos
);

// 🔹 Buscar movimento específico → admin, gerente, estoquista
router.get('/:id', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  controller.buscarMovimento
);

// 🔹 Criar movimento (entrada/saída) → admin, gerente, estoquista
router.post('/', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  validate(criarMovimentoSchema), 
  controller.criarMovimento
);

module.exports = router;

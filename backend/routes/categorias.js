const express = require('express');
const router = express.Router();
const controller = require('../controllers/categoriasController');
const { autenticar, autorizar } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { listarCategoriasSchema } = require('../validators/categoriasSchemas');

// 🔹 Listar categorias → admin, gerente, estoquista
router.get('/', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  validate(listarCategoriasSchema), 
  controller.listarCategorias
);

// 🔹 Buscar categoria por ID → admin, gerente, estoquista
router.get('/:id', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  controller.buscarCategoria
);

// 🔹 Criar categoria → admin, gerente
router.post('/', 
  autenticar, 
  autorizar('admin', 'gerente'), 
  controller.criarCategoria
);

// 🔹 Atualizar categoria → admin, gerente
router.put('/:id', 
  autenticar, 
  autorizar('admin', 'gerente'), 
  controller.atualizarCategoria
);

// 🔹 Deletar categoria → apenas admin
router.delete('/:id', 
  autenticar, 
  autorizar('admin'), 
  controller.deletarCategoria
);

module.exports = router;

const express = require('express');
const router = express.Router();
const controller = require('../controllers/produtosController');
const validate = require('../middleware/validate');
const { autenticar, autorizar } = require('../middleware/auth'); // 👈 importa RBAC
const { 
  listarProdutosSchema, 
  buscarProdutoSchema, 
  criarProdutoSchema, 
  atualizarProdutoSchema 
} = require('../validators/produtosSchemas');

// 🔹 Listar produtos → admin, gerente, estoquista
router.get('/', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  validate(listarProdutosSchema), 
  controller.listarProdutos
);

// 🔹 Buscar produto por ID → admin, gerente, estoquista
router.get('/:id', 
  autenticar, 
  autorizar('admin', 'gerente', 'estoquista'), 
  validate(buscarProdutoSchema), 
  controller.buscarProduto
);

// 🔹 Criar produto → admin, gerente
router.post('/', 
  autenticar, 
  autorizar('admin', 'gerente'), 
  validate(criarProdutoSchema), 
  controller.criarProduto
);

// 🔹 Atualizar produto → admin, gerente
router.put('/:id', 
  autenticar, 
  autorizar('admin', 'gerente'), 
  validate(atualizarProdutoSchema), 
  controller.atualizarProduto
);

// 🔹 Deletar produto → apenas admin
router.delete('/:id', 
  autenticar, 
  autorizar('admin'), 
  controller.deletarProduto
);

module.exports = router;

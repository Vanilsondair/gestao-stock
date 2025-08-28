const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const validate = require('../middleware/validate');
const { registrarSchema, loginSchema, atualizarUsuarioSchema } = require('../validators/usuariosSchemas');
const { autenticar, autorizar } = require('../middleware/auth');

// 🔹 Registrar e Login → abertos
router.post('/registrar', validate(registrarSchema), usuariosController.registrar);
router.post('/login', validate(loginSchema), usuariosController.login);

// 🔹 Listar todos usuários → só admin
router.get('/', autenticar, autorizar('admin'), usuariosController.listarUsuarios);

// 🔹 Buscar perfil do usuário → admin ou o próprio usuário
router.get('/:id',
  autenticar,
  (req, res, next) => {
    if (req.user.role === 'admin' || req.user.id == req.params.id) {
      return next();
    }
    return res.status(403).json({ error: 'Acesso negado' });
  },
  usuariosController.buscarUsuario
);

// 🔹 Atualizar usuário → admin ou o próprio
router.put('/:id',
  autenticar,
  (req, res, next) => {
    if (req.user.role === 'admin' || req.user.id == req.params.id) {
      return next();
    }
    return res.status(403).json({ error: 'Acesso negado' });
  },
  validate(atualizarUsuarioSchema),
  usuariosController.atualizarUsuario
);

// Criar usuário (apenas admin)
router.post('/',
  autenticar,
  autorizar('admin'),
  validate(registrarSchema),
  usuariosController.registrar
);


// 🔹 Deletar usuário → apenas admin
router.delete('/:id', autenticar, autorizar('admin'), usuariosController.deletarUsuario);

module.exports = router;

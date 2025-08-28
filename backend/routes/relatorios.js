const express = require('express');
const router = express.Router();
const controller = require('../controllers/relatoriosController');
const validate = require('../middleware/validate');
const { autenticar } = require('../middleware/auth');
const { stockBaixoSchema, historicoMovimentosSchema } = require('../validators/relatoriosSchemas');

router.get('/stock-baixo', autenticar, validate(stockBaixoSchema), controller.stockBaixo);
router.get('/movimentos', autenticar, validate(historicoMovimentosSchema), controller.historicoMovimentos);
router.get('/valor-stock', autenticar, controller.valorTotalStock);

module.exports = router;

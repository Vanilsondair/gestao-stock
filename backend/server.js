// server.js
const express = require('express');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

// Rotas
const usuariosRoutes = require('./routes/usuarios');
const produtosRoutes = require('./routes/produtos');
const movimentosRoutes = require('./routes/movimentos');
const categoriasRoutes = require('./routes/categorias');
const relatoriosRoutes = require('./routes/relatorios');

dotenv.config();
const app = express();

// 🔹 Segurança básica e CORS
app.use(helmet());
app.use(cors());

// 🔹 Parser JSON (apenas um, para evitar conflitos)
app.use(express.json({ limit: '1mb' }));

// 🔹 Logs de requisição (morgan -> winston)
app.use(
  morgan('combined', {
    stream: {
      write: (message) =>
        logger.http ? logger.http(message.trim()) : logger.info(message.trim()),
    },
  })
);

// 🔹 Rotas
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/movimentos', movimentosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/relatorios', relatoriosRoutes);

// 🔹 404 padrão
app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada' }));

// 🔹 Handler de erros (sempre por último)
app.use(errorHandler);

// 🔹 Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => logger.info(`Servidor rodando na porta ${PORT}`));

const logger = require('../utils/logger');

module.exports = (err, req, res, next) => {
  const status = err.status || 500;

  // Log detalhado (sem vazar dados sensíveis ao cliente)
  logger.error({
    msg: 'Unhandled error',
    status,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    stack: err.stack,
  });

  res.status(status).json({
    error: err.publicMessage || 'Erro interno do servidor',
    ...(process.env.NODE_ENV !== 'production' ? { details: err.message } : {})
  });
};

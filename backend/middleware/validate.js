const { ZodError } = require('zod');
const HttpError = require('../utils/httpError');

const validate = (schema) => (req, res, next) => {
  try {
    // Validamos o pacote { body, query, params }
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    next();
  } catch (e) {
    if (e instanceof ZodError) {
      // Mapeia mensagens amigáveis
      const msgs = e.errors.map(er => er.message).join('; ');
      return next(new HttpError(400, 'Dados inválidos', msgs));
    }
    next(e);
  }
};

module.exports = validate;

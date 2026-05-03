const logger = require('../utils/logger');

function notFound(req, res, next) {
  res.status(404).json({ message: 'Маршрут не знайдено' });
}

function errorHandler(err, req, res, next) {
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method
  });

  res.status(err.status || 500).json({
    message: err.message || 'Внутрішня помилка сервера'
  });
}

module.exports = { notFound, errorHandler };

const path = require('path');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'error',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: path.join(__dirname, '..', 'logs', 'error.log') }),
    new winston.transports.Console()
  ]
});

module.exports = logger;

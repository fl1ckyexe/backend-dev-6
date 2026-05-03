require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize } = require('./models');
const { passport } = require('./config/passport');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const adminRoutes = require('./routes/admin');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(morgan('dev'));
app.use(passport.initialize());

app.get('/api', (req, res) => {
  res.json({
    message: 'MediQueue LR3 REST API працює',
    database: process.env.DB_NAME || 'mediqueue_db',
    modules: ['register', 'login', 'jwt', 'roles', 'validation', 'refresh token']
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Підключення до MySQL успішне');

    await sequelize.sync();
    console.log('Моделі Sequelize синхронізовано з БД');

    app.listen(PORT, () => {
      console.log(`Сервер запущено на http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Помилка запуску сервера:', error.message);
  }
}

startServer();

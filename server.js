require('dotenv').config();
const express = require('express');
const { sequelize } = require('./models');
const patientRoutes = require('./routes/patients');
const appointmentRoutes = require('./routes/appointments');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'MediQueue API працює',
    database: process.env.DB_NAME || 'mediqueue_db'
  });
});

app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);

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

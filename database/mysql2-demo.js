require('dotenv').config();
const mysql = require('mysql2/promise');

async function runDemo() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'mediqueue_db'
  });

  try {
    const [insertResult] = await connection.execute(
      `INSERT INTO patients (full_name, phone, email, birth_date)
       VALUES (?, ?, ?, ?)`,
      ['Тестовий Пацієнт', '+380991112244', 'test.patient@example.com', '2000-01-15']
    );

    const newPatientId = insertResult.insertId;

    const [rows] = await connection.execute(
      `SELECT id, full_name, phone, email FROM patients WHERE id = ?`,
      [newPatientId]
    );
    console.log('SELECT result:', rows);

    await connection.execute(
      `UPDATE patients SET phone = ? WHERE id = ?`,
      ['+380991112245', newPatientId]
    );
    console.log('UPDATE completed');

    await connection.execute(
      `DELETE FROM patients WHERE id = ?`,
      [newPatientId]
    );
    console.log('DELETE completed');
  } finally {
    await connection.end();
  }
}

runDemo().catch(error => {
  console.error('MySQL2 demo error:', error.message);
});

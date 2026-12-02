const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // Ajusta a tu configuración de XAMPP
  database: 'aw_practica',
  port: 3306
};

app.get('/api/db-check', async (req, res) => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    await connection.query('SELECT 1');
    await connection.end();

    res.json({ conectado: true });
  } catch (error) {
    console.error('Error conectando con MySQL:', error.message);
    res.status(500).json({ conectado: false });
  }
});

app.listen(3000, () => {
  console.log('Servidor en http://localhost:3000');
});
const express = require('express');
const mysql = require('mysql2/promise');

const router = express.Router();
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',   //process es el proceso en el que esta y quiere sus variables de entonro(env)
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'aw_practica',
    port: Number(process.env.DB_PORT || 3306)
};

router.get('/db-check', async (req, res) => {
    let connection;

    try {
        connection = await mysql.createConnection(dbConfig);
        await connection.query('SELECT 1');//query minima para ver q funcione
        await connection.end();
        res.json({ conectado: true });  //devuelve que esta conectado
    } catch (error) {
        console.error('Error conectando con MySQL:', error.message);
        res.status(500).json({ conectado: false });
    }
});

module.exports = router;

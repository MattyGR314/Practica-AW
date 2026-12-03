const express = require('express');

const router = express.Router();


router.get('/db-check', async (req, res) => {
    let connection;

    try {
        await req.app.locals.db.query('SELECT 1'); // Realiza una consulta simple para verificar la conexión
        res.json({ conectado: true });
    } catch (error) {
        console.error('Error conectando con MariaDB:', error.message);
        res.status(500).json({ conectado: false });
    }
});

module.exports = router;

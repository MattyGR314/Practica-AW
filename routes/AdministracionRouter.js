const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
    res.render('Administrador/administracion');
});

router.get('/estadisticas', (req, res) => {
    res.render('Administrador/estadisticas');
});

router.get('/importadatos', (req, res) => {
    res.render('Administrador/importadatos');
});

module.exports = router;

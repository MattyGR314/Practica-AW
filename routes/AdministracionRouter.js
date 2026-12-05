const express = require('express');

const router = express.Router();
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

router.get('/', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/administracion');
});

router.get('/estadisticas', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/estadisticas');
});

router.get('/importadatos', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/importadatos');
});

module.exports = router;

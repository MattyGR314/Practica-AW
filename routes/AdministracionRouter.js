const express = require('express');

const router = express.Router();
const { requerirAdministradorPagina } = require('../public/js/autorizacion.js');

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

const express = require('express');
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/gestionar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/gestionaraulas');
});

router.get('/editar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/editaraula');
});

router.get('/alta', requerirAdministradorPagina, (req, res,) => {
    res.render('Administrador/altaAula');
});

router.get('/lista', (req, res) => {
    res.render('General/listaaulas');
});

module.exports = router;

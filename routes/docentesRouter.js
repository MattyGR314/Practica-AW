const express = require('express');
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/gestionar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/gestionardocentes');
});

router.get('/editar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/editardocente');
});

router.get('/alta', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/altaDocente');
});

router.get('/lista', async (req, res) => {
    res.render('General/listadocente');
});

module.exports = router;

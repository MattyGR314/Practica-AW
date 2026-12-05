const express = require('express');
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/gestionar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/gestionarcursos');
});

router.get('/editar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/editarcurso');
});

router.get('/alta', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/altaCurso');
});

router.get('/lista', (req, res) => {
    res.render('General/listacursos');
});

router.get('/curso1', (req, res) => {
    res.render('General/curso1');
});

module.exports = router;

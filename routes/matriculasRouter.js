const express = require('express');
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/gestionar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/gestionarmatriculas');
});

router.get('/editar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/editarmatricula');
});

router.get('/matricular', (req, res) => {
    if (!req.session || !req.session.usuario) {
        return res.redirect('/usuarios/inicio-sesion');
    }
    return res.render('General/matricula');
});

router.get('/alta', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/altaMatricula');
});

router.get('/mis', (req, res) => {
    if (!req.session || !req.session.usuario) {
        return res.redirect('/usuarios/inicio-sesion');
    }
    return res.render('Usuario/mismatriculas');
});

module.exports = router;

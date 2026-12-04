const express = require('express');
const usuariosSA = require('../Servicios/usuariosSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const usuarios = await usuariosSA.listarUsuarios(req.app.locals.db);
    res.render('Administrador/gestionarusuarios', { usuarios: JSON.stringify(usuarios) });
});

router.get('/alta', (req, res) => {
    res.render('Administrador/altaUsuario');
});

router.get('/perfil', (req, res) => {
    res.render('Usuario/perfil');
});

router.get('/editar-perfil', (req, res) => {
    res.render('General/editarperfil');
});

router.get('/registro', (req, res) => {
    res.render('General/registro');
});

router.get('/inicio-sesion', (req, res) => {
    res.render('General/inicio-sesion');
});

module.exports = router;

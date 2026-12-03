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

router.post('/alta', async (req, res, next) => {
    try {
        const { nombre, email, password, confirmar_password } = req.body;
        if (password !== confirmar_password) {
            const error = new Error('Las contraseñas no coinciden.');
            error.statusCode = 400;
            throw error;
        }
        await usuariosSA.altaUsuario(req.app.locals.db, { nombre, email, password });
        res.redirect('/usuarios/gestionar');
    } catch (error) {
        next(error);
    }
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

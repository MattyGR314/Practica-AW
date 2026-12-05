const express = require('express');
const usuariosSA = require('../Servicios/usuariosSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const usuarios = await usuariosSA.listarUsuarios(req.app.locals.db);
    res.render('Administrador/gestionarusuarios', { usuarios: JSON.stringify(usuarios) });
});

router.get('/editar', async (req, res, next) => {
    try {
        const id = Number(req.query.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error('Indica un ID de usuario válido.');
            error.statusCode = 400;
            throw error;
        }

        const db = req.app.locals.db;
        const [usuario, roles] = await Promise.all([
            usuariosSA.obtenerUsuario(db, id),
            usuariosSA.listarRoles(db)
        ]);
        if (!usuario) {
            const error = new Error('Usuario no encontrado.');
            error.statusCode = 404;
            throw error;
        }

        res.render('Administrador/editarusuario', { usuario, roles });
    } catch (error) {
        next(error);
    }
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

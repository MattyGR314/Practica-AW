const express = require('express');
const usuariosSA = require('../Servicios/usuariosSA.js');
const { requerirAdministradorPagina } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/gestionar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/gestionarusuarios');
});

router.get('/editar', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/editarusuario');
});

router.get('/alta', requerirAdministradorPagina, (req, res) => {
    res.render('Administrador/altaUsuario');
});

router.get('/perfil', (req, res) => {
    const usuarioSesion = req.session && req.session.usuario;
    if (!usuarioSesion) {
        return res.redirect('/usuarios/inicio-sesion');
    }
    return res.render('Usuario/perfil');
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

router.get('/estado-sesion', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const usuario = req.session.usuario;
    res.json({
        autenticado: Boolean(usuario),
        rol: usuario ? usuario.rol : null
    });
});

router.post('/inicio-sesion', async (req, res, next) => {
    try {
        const usuario = await usuariosSA.iniciarSesion(
            req.app.locals.db,
            req.body.email,
            req.body.password
        );

        req.session.usuario = usuario; //guarda la sesion
        res.json({ ok: true, usuario });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error al iniciar sesión:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
});

router.post('/cerrar-sesion', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ error: 'Error al cerrar sesión.' });
        }
        res.clearCookie('connect.sid');
        res.json({ ok: true });
    });
});

router.get('/miperfil', (req, res) => {
    const usuario = req.session && req.session.usuario;
    if (!usuario) {
        return res.redirect('/usuarios/inicio-sesion');
    }
    return res.redirect('/usuarios/perfil');
});

module.exports = router;

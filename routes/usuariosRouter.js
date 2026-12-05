const express = require('express');
const usuariosSA = require('../Servicios/usuariosSA.js');
const responder = require('./responder.js');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, 'uploads/');
    },
    filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        callback(null, file.fieldname + '-' + uniqueSuffix);
    }
});

const upload = multer({ storage });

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

router.get('/perfil', async (req, res, next) => {
    const usuarioSesion = req.session.usuario;
    if (!usuarioSesion) {
        return res.redirect('/usuarios/inicio-sesion');
    }

    try {
        const usuario = await usuariosSA.obtenerUsuario(
            req.app.locals.db,
            usuarioSesion.id
        );
        if (!usuario || Number(usuario.activo) !== 1) {
            return res.redirect('/usuarios/inicio-sesion');
        }

        res.render('Usuario/perfil', { usuario });
    } catch (error) {
        next(error);
    }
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
    res.json({ autenticado: Boolean(req.session.usuario) });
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

router.post('/usuarios', upload.single('foto'), (req, res) => {
    const datos = req.body || {};
    const { nombre, email, password, confirmar_password } = datos;
    if (password !== confirmar_password) {
        return res.status(400).json({ error: 'Las contraseñas no coinciden.' });
    }

    return responder.responderAlta(res, () => usuariosSA.altaUsuario(
        req.app.locals.db,
        {
            nombre,
            email,
            password,
            foto: req.file ? `uploads/${req.file.filename}` : datos.foto
        }
    ));
});

router.post('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => usuariosSA.bajaUsuario(req.app.locals.db, id),
        'Usuario dado de baja correctamente.'
    );
});

router.patch('/usuarios/:id', upload.single('foto'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responder.responderEdicion(
        res,
        id,
        () => usuariosSA.editarUsuario(req.app.locals.db, id, datos),
        'Usuario editado correctamente.'
    );
});

router.get('/miperfil', (req, res) => {
    const usuario = req.session.usuario;
    if (!usuario) {
        return res.redirect('/usuarios/inicio-sesion');
    }
    res.render('Usuario/miperfil', { usuario });
});

module.exports = router;

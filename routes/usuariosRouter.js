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

module.exports = router;

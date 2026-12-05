const express = require('express');
const usuariosSA = require('../Servicios/usuariosSA.js');
const responder = require('./responder.js');
const upload = require('../middleware/apiUpload.js');
const {
    esAdministrador,
    requerirAdministradorApi
} = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/admin', requerirAdministradorApi, async (req, res, next) => {
    try {
        return res.status(200).json(await usuariosSA.listarUsuarios(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/admin/:id', requerirAdministradorApi, async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de usuario válido.' });
    }
    try {
        const db = req.app.locals.db;
        const [usuario, roles] = await Promise.all([
            usuariosSA.obtenerUsuario(db, id),
            usuariosSA.listarRoles(db)
        ]);
        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }
        return res.status(200).json({ usuario, roles });
    } catch (error) {
        return next(error);
    }
});

router.get('/perfil', async (req, res, next) => {
    const usuarioSesion = req.session && req.session.usuario;
    if (!usuarioSesion) {
        return res.status(401).json({ error: 'Inicia sesión para consultar tu perfil.' });
    }
    try {
        const usuario = await usuariosSA.obtenerUsuario(req.app.locals.db, usuarioSesion.id);
        if (!usuario || Number(usuario.activo) !== 1) {
            return res.status(401).json({ error: 'La sesión ya no es válida.' });
        }
        return res.status(200).json(usuario);
    } catch (error) {
        return next(error);
    }
});

router.post('/', upload.single('foto'), (req, res) => {
    const datos = req.body || {};
    const { nombre, email, password, confirmar_password } = datos;
    if (password !== confirmar_password) {
        return res.status(400).json({ error: 'Las contraseñas no coinciden.' });
    }

    const rolSolicitado = typeof datos.rol === 'string'
        ? datos.rol.trim().toLowerCase()
        : 'alumno';
    const rolAdministrativo = ['admin', 'administrador'].includes(rolSolicitado);
    if (rolAdministrativo && !esAdministrador(req)) {
        return res.status(403).json({
            error: 'Sólo un administrador puede crear usuarios administradores.'
        });
    }
    if (esAdministrador(req) && !['alumno', 'admin'].includes(rolSolicitado)) {
        return res.status(400).json({ error: 'Selecciona un rol válido.' });
    }

    return responder.responderAlta(res, () => usuariosSA.altaUsuario(
        req.app.locals.db,
        {
            nombre,
            email,
            password,
            rol: esAdministrador(req) ? rolSolicitado : 'alumno',
            foto: req.file ? `uploads/${req.file.filename}` : datos.foto
        }
    ));
});

router.delete('/:id', requerirAdministradorApi, (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => usuariosSA.bajaUsuario(req.app.locals.db, id),
        'Usuario dado de baja correctamente.'
    );
});

router.patch('/:id', requerirAdministradorApi, upload.single('foto'), (req, res) => {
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

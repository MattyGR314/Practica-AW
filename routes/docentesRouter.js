const express = require('express');
const docentesSA = require('../Servicios/docentesSA.js');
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
    const docentes = await docentesSA.listarDocentes(req.app.locals.db);
    res.render('Administrador/gestionardocentes', { docentes: JSON.stringify(docentes) });
});

router.get('/editar', async (req, res, next) => {
    try {
        const id = Number(req.query.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error('Indica un ID de docente válido.');
            error.statusCode = 400;
            throw error;
        }
        const docente = await docentesSA.obtenerDocente(req.app.locals.db, id);
        if (!docente) {
            const error = new Error('Docente no encontrado.');
            error.statusCode = 404;
            throw error;
        }
        res.render('Administrador/editardocente', { docente });
    } catch (error) {
        next(error);
    }
});

router.get('/alta', (req, res) => {
    res.render('Administrador/altaDocente');
});

router.get('/lista', async (req, res) => {
    const docentes = await docentesSA.listarDocentesActivos(req.app.locals.db);
    res.render('General/listadocente', { docentes: JSON.stringify(docentes) });
});

router.post('/docentes', upload.single('foto'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responder.responderAlta(res, () => docentesSA.altaDocente(req.app.locals.db, datos));
});

router.post('/docentes/:id', (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => docentesSA.bajaDocente(req.app.locals.db, id),
        'Docente dado de baja correctamente.'
    );
});

router.patch('/docentes/:id', upload.single('foto'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responder.responderEdicion(
        res,
        id,
        () => docentesSA.editarDocente(req.app.locals.db, id, datos),
        'Docente editado correctamente.'
    );
});

module.exports = router;

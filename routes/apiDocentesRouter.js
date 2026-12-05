const express = require('express');
const docentesSA = require('../Servicios/docentesSA.js');
const responder = require('./responder.js');
const upload = require('../middleware/apiUpload.js');
const { requerirAdministradorApi } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/', async (req, res, next) => {
    try {
        const docentes = await docentesSA.listarDocentesActivosConCursos(req.app.locals.db);
        return res.status(200).json(docentes);
    } catch (error) {
        return next(error);
    }
});

router.get('/admin', requerirAdministradorApi, async (req, res, next) => {
    try {
        return res.status(200).json(await docentesSA.listarDocentes(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/admin/:id', requerirAdministradorApi, async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de docente válido.' });
    }
    try {
        const docente = await docentesSA.obtenerDocente(req.app.locals.db, id);
        if (!docente) {
            return res.status(404).json({ error: 'Docente no encontrado.' });
        }
        return res.status(200).json(docente);
    } catch (error) {
        return next(error);
    }
});

router.post('/', requerirAdministradorApi, upload.single('foto'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responder.responderAlta(res, () => docentesSA.altaDocente(req.app.locals.db, datos));
});

router.delete('/:id', requerirAdministradorApi, (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => docentesSA.bajaDocente(req.app.locals.db, id),
        'Docente dado de baja correctamente.'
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
        () => docentesSA.editarDocente(req.app.locals.db, id, datos),
        'Docente editado correctamente.'
    );
});

module.exports = router;

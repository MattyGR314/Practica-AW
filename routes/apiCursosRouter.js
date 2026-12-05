const express = require('express');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const aulasSA = require('../Servicios/aulasSA.js');
const responder = require('./responder.js');
const upload = require('../middleware/apiUpload.js');
const { requerirAdministradorApi } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/lista', async (req, res, next) => {
    try {
        return res.status(200).json(await cursosSA.listarCursosActivos(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/detalles/:id', async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de curso válido.' });
    }
    try {
        const curso = await cursosSA.detallesCurso(req.app.locals.db, id);
        if (!curso) {
            return res.status(404).json({ error: 'Curso no encontrado.' });
        }
        return res.status(200).json(curso);
    } catch (error) {
        return next(error);
    }
});

router.get('/admin', requerirAdministradorApi, async (req, res, next) => {
    try {
        return res.status(200).json(await cursosSA.listarCursos(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/opciones', requerirAdministradorApi, async (req, res, next) => {
    try {
        const db = req.app.locals.db;
        const [docentes, aulas] = await Promise.all([
            docentesSA.listarDocentesActivos(db),
            aulasSA.listarAulas(db)
        ]);
        return res.status(200).json({ docentes, aulas });
    } catch (error) {
        return next(error);
    }
});

router.get('/editar/:id', requerirAdministradorApi, async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de curso válido.' });
    }
    try {
        const db = req.app.locals.db;
        const [curso, docentes, aulas] = await Promise.all([
            cursosSA.obtenerCurso(db, id),
            docentesSA.listarDocentes(db),
            aulasSA.listarAulasInact(db)
        ]);
        if (!curso) {
            return res.status(404).json({ error: 'Curso no encontrado.' });
        }
        return res.status(200).json({ curso, docentes, aulas });
    } catch (error) {
        return next(error);
    }
});

router.post('/', requerirAdministradorApi, upload.single('imagen'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.imagen = `uploads/${req.file.filename}`;
    }
    return responder.responderAlta(
        res,
        () => cursosSA.altaCurso(req.app.locals.db, datos),
        'Curso creado correctamente.'
    );
});

router.put('/:id', requerirAdministradorApi, upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.imagen = `uploads/${req.file.filename}`;
    }
    return responder.responderEdicion(
        res,
        id,
        () => cursosSA.editarCurso(req.app.locals.db, id, datos),
        'Curso editado correctamente.'
    );
});

router.delete('/:id', requerirAdministradorApi, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de curso válido.' });
    }

    return responder.responderBaja(
        res,
        () => cursosSA.bajaCurso(req.app.locals.db, id),
        'Curso dado de baja correctamente.'
    );
});

module.exports = router;

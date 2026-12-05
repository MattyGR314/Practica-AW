const express = require('express');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const aulasSA = require('../Servicios/aulasSA.js');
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
    const cursos = await cursosSA.listarCursos(req.app.locals.db);
    res.render('Administrador/gestionarcursos', { cursos: JSON.stringify(cursos) });
});

router.get('/editar', async (req, res, next) => {
    try {
        const id = Number(req.query.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error('Indica un ID de curso válido.');
            error.statusCode = 400;
            throw error;
        }

        const db = req.app.locals.db;
        const [curso, docentes, aulas] = await Promise.all([
            cursosSA.obtenerCurso(db, id),
            docentesSA.listarDocentes(db),
            aulasSA.listarAulasInact(db)
        ]);
        if (!curso) {
            const error = new Error('Curso no encontrado.');
            error.statusCode = 404;
            throw error;
        }

        res.render('Administrador/editarcurso', { curso, docentes, aulas });
    } catch (error) {
        next(error);
    }
});

router.get('/alta', async (req, res, next) => {
    try {
        const db = req.app.locals.db;
        const [docentes, aulas] = await Promise.all([
            docentesSA.listarDocentesActivos(db),
            aulasSA.listarAulas(db)
        ]);
        res.render('Administrador/altaCurso', { docentes, aulas });
    } catch (error) {
        next(error);
    }
});

router.get('/lista', async (req, res) => {
    const cursos = await cursosSA.listarCursosActivos(req.app.locals.db);
    res.render('General/listacursos', { cursos: JSON.stringify(cursos) });
});

router.get('/curso1',async (req, res) => {
    const idCurso = Number(req.query.idCurso);
    const curso = await cursosSA.detallesCurso(req.app.locals.db, idCurso);
    
    res.render('General/curso1', { curso: JSON.stringify(curso) });
});

router.get('/cursos', async (req, res, next) => {
    try {
        const cursos = await cursosSA.listarCursos(req.app.locals.db);
        return res.status(200).json(cursos);
    } catch (error) {
        return next(error);
    }
});

router.get('/cursos/:id', async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de curso válido.' });
    }

    try {
        const curso = await cursosSA.obtenerCurso(req.app.locals.db, id);
        if (!curso) {
            return res.status(404).json({ error: 'Curso no encontrado.' });
        }
        return res.status(200).json(curso);
    } catch (error) {
        return next(error);
    }
});

router.post('/cursos', upload.single('imagen'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.imagen = `uploads/${req.file.filename}`;
    }
    return responder.responderAlta(res, () => cursosSA.altaCurso(req.app.locals.db, datos));
});

router.put('/cursos/:id', upload.single('imagen'), (req, res) => {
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

router.delete('/cursos/:id', (req, res) => {
    const { id } = req.params;
    const idNumerico = Number(id);
    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        return res.status(400).json({ error: 'Indica un ID de curso válido.' });
    }

    return responder.responderBaja(
        res,
        () => cursosSA.bajaCurso(req.app.locals.db, idNumerico),
        'Curso dado de baja correctamente.'
    );
});

module.exports = router;

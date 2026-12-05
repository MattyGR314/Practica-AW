const express = require('express');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const aulasSA = require('../Servicios/aulasSA.js');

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

module.exports = router;

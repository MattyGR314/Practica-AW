const express = require('express');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const aulasSA = require('../Servicios/aulasSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const cursos = await cursosSA.listarCursos(req.app.locals.db);
    res.render('Administrador/gestionarcursos', { cursos: JSON.stringify(cursos) });
});

router.get('/editar', (req, res) => {
    res.render('Administrador/editarcurso');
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

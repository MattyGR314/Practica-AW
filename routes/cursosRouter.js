const express = require('express');
const cursosSA = require('../Servicios/cursosSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const cursos = await cursosSA.listarCursos(req.app.locals.db);
    res.render('Administrador/gestionarcursos', { cursos: JSON.stringify(cursos) });
});

router.get('/editar', (req, res) => {
    res.render('Administrador/editarcurso');
});

router.get('/lista', async (req, res) => {
    const cursos = await cursosSA.listarCursosActivos(req.app.locals.db);
    res.render('General/listacursos', { cursos: JSON.stringify(cursos) });
});

router.get('/curso1', (req, res) => {
    res.render('General/curso1');
});

module.exports = router;

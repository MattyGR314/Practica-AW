const express = require('express');

const router = express.Router();

const aulasSA = require('../Servicios/aulasSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const matriculasSA = require('../Servicios/matriculasSA.js');

router.get('/', (req, res) => {
    res.render('Administrador/administracion');
});

router.get('/estadisticas', async (req, res) => {
     const [numeroAulas, numeroCursos, numeroUsuarios, numeroDocentes, numeroMatriculas] = await Promise.all([
        aulasSA.contarAulasActivas(req.app.locals.db),
        cursosSA.contarCursosActivos(req.app.locals.db),
        usuariosSA.contarUsuariosActivos(req.app.locals.db),
        docentesSA.contarDocentesActivos(req.app.locals.db),
        matriculasSA.contarMatriculasActivas(req.app.locals.db)
    ]);
    
    res.render('Administrador/estadisticas', {
        numeroAulas,
        numeroCursos,
        numeroUsuarios,
        numeroDocentes,
        numeroMatriculas
    });
});

router.get('/importadatos', (req, res) => {
    res.render('Administrador/importadatos');
});

module.exports = router;

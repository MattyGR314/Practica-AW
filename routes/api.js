const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const { requerirAdministradorApi } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/db-check', async (req, res) => {
    try {
        await req.app.locals.db.query('SELECT 1');
        res.json({ conectado: true });
    } catch (error) {
        console.error('Error conectando con MariaDB:', error.message);
        res.status(500).json({ conectado: false });
    }
});

router.get('/estadisticas', requerirAdministradorApi, async (req, res, next) => {
    const db = req.app.locals.db;
    try {
        const [aulas, cursos, usuarios, docentes, matriculas] = await Promise.all([
            aulasSA.contarAulasActivas(db),
            cursosSA.contarCursosActivos(db),
            usuariosSA.contarUsuariosActivos(db),
            docentesSA.contarDocentesActivos(db),
            matriculasSA.contarMatriculasActivas(db)
        ]);
        return res.status(200).json({
            aulas: Number(aulas),
            cursos: Number(cursos),
            usuarios: Number(usuarios),
            docentes: Number(docentes),
            matriculas: Number(matriculas)
        });
    } catch (error) {
        return next(error);
    }
});

router.use('/aulas', require('./apiAulasRouter.js'));
router.use('/cursos', require('./apiCursosRouter.js'));
router.use('/docentes', require('./apiDocentesRouter.js'));
router.use('/matriculas', require('./apiMatriculasRouter.js'));
router.use('/usuarios', require('./apiUsuariosRouter.js'));

module.exports = router;

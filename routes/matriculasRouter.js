const express = require('express');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const cursosSA = require('../Servicios/cursosSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const matriculas = await matriculasSA.listarMatriculas(req.app.locals.db);
    res.render('Administrador/gestionarmatriculas', { matriculas: JSON.stringify(matriculas) });
});

router.get('/editar', async (req, res, next) => {
    try {
        const id = Number(req.query.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error('Indica un ID de matrícula válido.');
            error.statusCode = 400;
            throw error;
        }

        const db = req.app.locals.db;
        const [matricula, usuarios, cursos] = await Promise.all([
            matriculasSA.obtenerMatricula(db, id),
            usuariosSA.listarUsuarios(db),
            cursosSA.listarCursos(db)
        ]);
        if (!matricula) {
            const error = new Error('Matrícula no encontrada.');
            error.statusCode = 404;
            throw error;
        }

        const alumnos = usuarios.filter((usuario) => usuario.rol === 'alumno');
        res.render('Administrador/editarmatricula', { matricula, alumnos, cursos });
    } catch (error) {
        next(error);
    }
});

router.get('/crear', (req, res) => {
    res.render('General/matricula');
});

router.get('/alta', async (req, res, next) => {
    try {
        const db = req.app.locals.db;
        const [usuarios, cursos] = await Promise.all([
            usuariosSA.listarUsuarios(db),
            cursosSA.listarCursosActivos(db)
        ]);
        const alumnos = usuarios.filter(
            (usuario) => usuario.rol === 'alumno' && usuario.estado === 'Activo'
        );
        res.render('Administrador/altaMatricula', { alumnos, cursos });
    } catch (error) {
        next(error);
    }
});

router.get('/mis', (req, res) => {
    res.render('Usuario/mismatriculas');
});

module.exports = router;

const express = require('express');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const cursosSA = require('../Servicios/cursosSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const matriculas = await matriculasSA.listarMatriculas(req.app.locals.db);
    res.render('Administrador/gestionarmatriculas', { matriculas: JSON.stringify(matriculas) });
});

router.get('/editar', (req, res) => {
    res.render('Administrador/editarmatricula');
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

router.post('/alta', async (req, res, next) => {
    try {
        await matriculasSA.altaMatricula(
            req.app.locals.db,
            req.body.id_usuario,
            req.body.id_curso
        );
        res.redirect('/matriculas/gestionar');
    } catch (error) {
        next(error);
    }
});

router.get('/mis', (req, res) => {
    res.render('Usuario/mismatriculas');
});

router.post('/alta', (req, res) => {
    // Aquí puedes manejar la lógica para dar de alta una matrícula
    // Por ejemplo, podrías insertar los datos en la base de datos
    res.send('Matrícula dada de alta');
});

module.exports = router;

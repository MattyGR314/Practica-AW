const express = require('express');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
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

router.post('/crear', (req, res) => {
    const usuario = req.session.usuario;
    if (!usuario) {
        return res.status(401).json({ error: 'Inicia sesión para matricularte.' });
    }

    const { id_curso } = req.body || {};
    return responder.responderAlta(res, () => matriculasSA.altaMatricula(
        req.app.locals.db,
        usuario.id,
        id_curso
    ), 'Matrícula realizada correctamente.');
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

router.get('/mis', async (req, res, next) => {
    const usuario = req.session.usuario;
    if (!usuario) {
        return res.redirect('/usuarios/inicio-sesion');
    }

    try {
        const matriculas = await matriculasSA.listarMatriculasPorUsuario(
            req.app.locals.db,
            usuario.id
        );
        res.render('Usuario/mismatriculas', {
            matriculas: JSON.stringify(matriculas)
        });
    } catch (error) {
        next(error);
    }
});

router.post('/mis/:id/cancelar', (req, res) => {
    const usuario = req.session.usuario;
    if (!usuario) {
        return res.status(401).json({ error: 'Inicia sesión para cancelar una matrícula.' });
    }

    return responder.responderBaja(
        res,
        () => matriculasSA.bajaMatriculaPorUsuario(
            req.app.locals.db,
            req.params.id,
            usuario.id
        ),
        'Matrícula cancelada correctamente.'
    );
});

router.post('/matriculas', (req, res) => {
    const { id_usuario, id_curso } = req.body || {};
    return responder.responderAlta(res, () => matriculasSA.altaMatricula(
        req.app.locals.db,
        id_usuario,
        id_curso
    ));
});

router.post('/matriculas/:id', (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => matriculasSA.bajaMatricula(req.app.locals.db, id),
        'Matrícula cancelada correctamente.'
    );
});

router.patch('/matriculas/:id', (req, res) => {
    const { id } = req.params;
    return responder.responderEdicion(
        res,
        id,
        () => matriculasSA.editarMatricula(req.app.locals.db, id, req.body || {}),
        'Matrícula editada correctamente.'
    );
});

module.exports = router;

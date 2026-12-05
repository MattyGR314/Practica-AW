const express = require('express');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
const responder = require('./responder.js');
const { requerirAdministradorApi } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/admin', requerirAdministradorApi, async (req, res, next) => {
    try {
        return res.status(200).json(await matriculasSA.listarMatriculas(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/admin/:id', requerirAdministradorApi, async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Indica un ID de matrícula válido.' });
    }
    try {
        const db = req.app.locals.db;
        const [matricula, usuarios, cursos] = await Promise.all([
            matriculasSA.obtenerMatricula(db, id),
            usuariosSA.listarUsuarios(db),
            cursosSA.listarCursos(db)
        ]);
        if (!matricula) {
            return res.status(404).json({ error: 'Matrícula no encontrada.' });
        }
        return res.status(200).json({
            matricula,
            alumnos: usuarios.filter((usuario) => usuario.rol === 'alumno'),
            cursos
        });
    } catch (error) {
        return next(error);
    }
});

router.get('/opciones', requerirAdministradorApi, async (req, res, next) => {
    try {
        const db = req.app.locals.db;
        const [usuarios, cursos] = await Promise.all([
            usuariosSA.listarUsuarios(db),
            cursosSA.listarCursosActivos(db)
        ]);
        const alumnos = usuarios.filter(
            (usuario) => usuario.rol === 'alumno' && usuario.estado === 'Activo'
        );
        return res.status(200).json({ alumnos, cursos });
    } catch (error) {
        return next(error);
    }
});

router.get('/mis', async (req, res, next) => {
    const usuario = req.session && req.session.usuario;
    if (!usuario) {
        return res.status(401).json({ error: 'Inicia sesión para consultar tus matrículas.' });
    }
    try {
        const matriculas = await matriculasSA.listarMatriculasPorUsuario(
            req.app.locals.db,
            usuario.id
        );
        return res.status(200).json(matriculas);
    } catch (error) {
        return next(error);
    }
});

router.post('/crear', (req, res) => {
    const usuario = req.session && req.session.usuario;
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

router.delete('/mis/:id', (req, res) => {
    const usuario = req.session && req.session.usuario;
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

router.post('/', requerirAdministradorApi, (req, res) => {
    const { id_usuario, id_curso } = req.body || {};
    return responder.responderAlta(res, () => matriculasSA.altaMatricula(
        req.app.locals.db,
        id_usuario,
        id_curso
    ));
});

router.delete('/:id', requerirAdministradorApi, (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => matriculasSA.bajaMatricula(req.app.locals.db, id),
        'Matrícula cancelada correctamente.'
    );
});

router.patch('/:id', requerirAdministradorApi, (req, res) => {
    const { id } = req.params;
    return responder.responderEdicion(
        res,
        id,
        () => matriculasSA.editarMatricula(req.app.locals.db, id, req.body || {}),
        'Matrícula editada correctamente.'
    );
});

module.exports = router;

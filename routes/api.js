const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');

const router = express.Router();

async function responderAlta(res, crear) {
    try {
        const resultado = await crear();
        const reactivada = Boolean(resultado && resultado.reactivada);
        return res.status(reactivada ? 200 : 201).json({
            id: resultado && resultado.insertId !== undefined ? resultado.insertId : null,
            mensaje: reactivada ? 'Matrícula reactivada correctamente.' : 'Registro creado correctamente.'
        });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando alta API:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
}

router.get('/db-check', async (req, res) => {
    try {
        await req.app.locals.db.query('SELECT 1'); // Realiza una consulta simple para verificar la conexión
        res.json({ conectado: true });
    } catch (error) {
        console.error('Error conectando con MariaDB:', error.message);
        res.status(500).json({ conectado: false });
    }
});

router.post('/aulas', (req, res) => {
    const { nombre, edificio, planta, capacidad, equipamiento } = req.body || {};
    return responderAlta(res, () => aulasSA.altaAula(
        req.app.locals.db,
        nombre,
        edificio,
        planta,
        capacidad,
        equipamiento
    ));
});

router.post('/cursos', (req, res) => {
    return responderAlta(res, () => cursosSA.altaCurso(req.app.locals.db, req.body || {}));
});

router.post('/docentes', (req, res) => {
    return responderAlta(res, () => docentesSA.altaDocente(req.app.locals.db, req.body || {}));
});

router.post('/matriculas', (req, res) => {
    const { id_usuario, id_curso } = req.body || {};
    return responderAlta(res, () => matriculasSA.altaMatricula(
        req.app.locals.db,
        id_usuario,
        id_curso
    ));
});

router.post('/usuarios', (req, res) => {
    const { nombre, email, password, confirmar_password } = req.body || {};
    if (password !== confirmar_password) {
        return res.status(400).json({ error: 'Las contraseñas no coinciden.' });
    }

    return responderAlta(res, () => usuariosSA.altaUsuario(
        req.app.locals.db,
        { nombre, email, password }
    ));
});

module.exports = router;

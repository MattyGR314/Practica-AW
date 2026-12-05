const express = require('express');
const docentesSA = require('../Servicios/docentesSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const docentes = await docentesSA.listarDocentes(req.app.locals.db);
    res.render('Administrador/gestionardocentes', { docentes: JSON.stringify(docentes) });
});

router.get('/editar', async (req, res, next) => {
    try {
        const id = Number(req.query.id);
        if (!Number.isInteger(id) || id <= 0) {
            const error = new Error('Indica un ID de docente válido.');
            error.statusCode = 400;
            throw error;
        }
        const docente = await docentesSA.obtenerDocente(req.app.locals.db, id);
        if (!docente) {
            const error = new Error('Docente no encontrado.');
            error.statusCode = 404;
            throw error;
        }
        res.render('Administrador/editardocente', { docente });
    } catch (error) {
        next(error);
    }
});

router.get('/alta', (req, res) => {
    res.render('Administrador/altaDocente');
});

router.get('/lista', async (req, res) => {
    const docentes = await docentesSA.listarDocentesActivos(req.app.locals.db);
    res.render('General/listadocente', { docentes: JSON.stringify(docentes) });
});

module.exports = router;

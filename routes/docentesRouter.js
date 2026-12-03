const express = require('express');
const docentesSA = require('../Servicios/docentesSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const docentes = await docentesSA.listarDocentes(req.app.locals.db);
    res.render('Administrador/gestionardocentes', { docentes: JSON.stringify(docentes) });
});

router.get('/editar', (req, res) => {
    res.render('Administrador/editardocente');
});

router.get('/alta', (req, res) => {
    res.render('Administrador/altaDocente');
});

router.post('/alta', async (req, res, next) => {
    try {
        await docentesSA.altaDocente(req.app.locals.db, req.body);
        res.redirect('/docentes/gestionar');
    } catch (error) {
        next(error);
    }
});

router.get('/lista', async (req, res) => {
    const docentes = await docentesSA.listarDocentesActivos(req.app.locals.db);
    res.render('General/listadocente', { docentes: JSON.stringify(docentes) });
});

module.exports = router;

const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const aulas = await aulasSA.listarAulasInact(req.app.locals.db);
    res.render('Administrador/gestionaraulas', { aulas: JSON.stringify(aulas || []) });
});

router.get('/editar', (req, res) => {
    res.render('Administrador/editaraula');
});

router.get('/alta', (req, res,) => {
    res.render('Administrador/altaAula');
});

router.get('/lista', async (req, res) => {
    const aulas = await aulasSA.listarAulas(req.app.locals.db);
    res.render('General/listaaulas', { aulas: JSON.stringify(aulas || []) });
});

module.exports = router;

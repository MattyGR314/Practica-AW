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

router.post('/altaok', async (req, res) => {
    const { nombre, edificio, planta, capacidad, equipamiento } = req.body;
    try {
        await aulasSA.altaAula(req.app.locals.db, nombre, edificio, planta, capacidad, equipamiento);
        res.redirect('/aulas/gestionar');
    } catch (error) {
        console.error('Error al dar de alta el aula:', error);
        res.status(500).send('Error al dar de alta el aula');
    }
});

router.get('/lista', async (req, res) => {
    const aulas = await aulasSA.listarAulas(req.app.locals.db);
    res.render('General/listaaulas', { aulas: JSON.stringify(aulas || []) });
});

module.exports = router;

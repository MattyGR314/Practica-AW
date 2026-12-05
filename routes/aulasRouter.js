const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');

const router = express.Router();

router.get('/gestionar', async (req, res) => {
    const aulas = await aulasSA.listarAulasInact(req.app.locals.db);
    res.render('Administrador/gestionaraulas', { aulas: JSON.stringify(aulas || []) });
});

router.get('/editar', async (req, res) => {
    const  id  = Number(req.query.id);
    try {
        const aula = await aulasSA.obtenerAula(req.app.locals.db, id);
        if (!aula) {
            return res.status(404).json({ error: 'Aula no encontrada.' });
        }
        res.render('Administrador/editaraula', { aula: JSON.stringify(aula) });
    } catch (error) {
        console.error('Error obteniendo aula:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
});

router.get('/alta', (req, res,) => {
    res.render('Administrador/altaAula');
});

router.get('/lista', async (req, res) => {
    const aulas = await aulasSA.listarAulas(req.app.locals.db);
    res.render('General/listaaulas', { aulas: JSON.stringify(aulas || []) });
});

module.exports = router;

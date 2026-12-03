const express = require('express');
const matriculasSA = require('../Servicios/matriculasSA.js');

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

router.get('/mis', (req, res) => {
    res.render('Usuario/mismatriculas');
});

router.post('/alta', (req, res) => {
    // Aquí puedes manejar la lógica para dar de alta una matrícula
    // Por ejemplo, podrías insertar los datos en la base de datos
    res.send('Matrícula dada de alta');
});

module.exports = router;

const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');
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

router.post('/aulas', upload.single('imagen'), (req, res) => {
    const { nombre, edificio, planta, capacidad, equipamiento } = req.body || {};
    const imagen = req.file ? `uploads/${req.file.filename}` : null;
    return responder.responderAlta(res, () => aulasSA.altaAula(
        req.app.locals.db,
        nombre,
        edificio,
        planta,
        capacidad,
        equipamiento,
        imagen
    ));
});

router.post('/aulas/:id', (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => aulasSA.bajaAula(req.app.locals.db, id),
        'Aula dada de baja correctamente.'
    );
});

router.patch('/aulas/:id', upload.single('foto'), async (req, res, next) => {
    try {
        const { id } = req.params;
        const db = req.app.locals.db;
        const datos = { ...(req.body || {}) };
        const aulaActual = await aulasSA.obtenerAula(db, id);
        if (!aulaActual) {
            return res.status(404).json({ error: 'Aula no encontrada.' });
        }
        datos.foto = req.file ? `uploads/${req.file.filename}` : aulaActual.foto;
        await aulasSA.editarAula(db, id, datos);
        return res.status(200).json({
            id: String(id),
            mensaje: 'Aula editada correctamente.'
        });
    } catch (error) {
        return next(error);
    }
});

module.exports = router;

const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');
const responder = require('./responder.js');
const upload = require('../middleware/apiUpload.js');
const { requerirAdministradorApi } = require('../middleware/autorizacion.js');

const router = express.Router();

router.get('/lista', async (req, res, next) => {
    try {
        return res.status(200).json(await aulasSA.listarAulas(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/admin', requerirAdministradorApi, async (req, res, next) => {
    try {
        return res.status(200).json(await aulasSA.listarAulasInact(req.app.locals.db));
    } catch (error) {
        return next(error);
    }
});

router.get('/:id', requerirAdministradorApi, async (req, res, next) => {
    try {
        const aula = await aulasSA.obtenerAula(req.app.locals.db, req.params.id);
        if (!aula) {
            return res.status(404).json({ error: 'Aula no encontrada.' });
        }
        return res.status(200).json(aula);
    } catch (error) {
        return next(error);
    }
});

router.post('/', requerirAdministradorApi, upload.single('imagen'), (req, res) => {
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

router.delete('/:id', requerirAdministradorApi, (req, res) => {
    const { id } = req.params;
    return responder.responderBaja(
        res,
        () => aulasSA.bajaAula(req.app.locals.db, id),
        'Aula dada de baja correctamente.'
    );
});

router.patch('/:id', requerirAdministradorApi, upload.single('foto'), async (req, res, next) => {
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

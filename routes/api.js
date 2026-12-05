const express = require('express');
const aulasSA = require('../Servicios/aulasSA.js');
const cursosSA = require('../Servicios/cursosSA.js');
const docentesSA = require('../Servicios/docentesSA.js');
const matriculasSA = require('../Servicios/matriculasSA.js');
const usuariosSA = require('../Servicios/usuariosSA.js');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/uploads/'));
    },

    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);    //mas seguridad
        const extension = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
    }
});
const imageExtensions = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/gif': ['.gif'],
    'image/webp': ['.webp']
};
const upload = multer({
    storage,
    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const allowedExtensions = Object.prototype.hasOwnProperty.call(imageExtensions, file.mimetype)
            ? imageExtensions[file.mimetype]
            : null;
        if (!allowedExtensions || !allowedExtensions.includes(extension)) {
            const error = new Error('El archivo debe ser una imagen JPG, PNG, GIF o WEBP.');
            error.statusCode = 400;
            return callback(error);
        }
        return callback(null, true);
    }
});

async function responderAlta(res, crear) {
    try {
        const resultado = await crear();
        const reactivada = Boolean(resultado && resultado.reactivada);
        return res.status(reactivada ? 200 : 201).json({
            id: resultado && resultado.insertId !== undefined ? String(resultado.insertId) : null,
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

async function responderEdicion(res, id, editar, mensaje) {
    try {
        await editar();
        return res.status(200).json({ id: String(id), mensaje });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando edición API:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
}

async function responderBaja(res, bajar, mensaje) {
    try {
        const resultado = await bajar();
        if (!resultado || resultado.affectedRows === 0) {
            return res.status(404).json({ error: 'No se encontró un registro activo con ese ID.' });
        }
        return res.json({ mensaje });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando baja API:', error);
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

router.post('/aulas', upload.single('imagen'), (req, res) => {
    const { nombre, edificio, planta, capacidad, equipamiento } = req.body || {};
    const imagen = req.file ? `uploads/${req.file.filename}` : null;
    return responderAlta(res, () => aulasSA.altaAula(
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
    return responderBaja(
        res,
        () => aulasSA.bajaAula(req.app.locals.db, id),
        'Aula dada de baja correctamente.'
    );
});

router.post('/cursos', upload.single('imagen'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.imagen = `uploads/${req.file.filename}`;
    }
    return responderAlta(res, () => cursosSA.altaCurso(req.app.locals.db, datos));
});

router.post('/cursos/:id', (req, res) => {
    const { id } = req.params;
    return responderBaja(
        res,
        () => cursosSA.bajaCurso(req.app.locals.db, id),
        'Curso dado de baja correctamente.'
    );
});

router.patch('/cursos/:id', upload.single('imagen'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.imagen = `uploads/${req.file.filename}`;
    }
    return responderEdicion(
        res,
        id,
        () => cursosSA.editarCurso(req.app.locals.db, id, datos),
        'Curso editado correctamente.'
    );
});

router.post('/docentes', upload.single('foto'), (req, res) => {
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responderAlta(res, () => docentesSA.altaDocente(req.app.locals.db, datos));
});

router.post('/docentes/:id', (req, res) => {
    const { id } = req.params;
    return responderBaja(
        res,
        () => docentesSA.bajaDocente(req.app.locals.db, id),
        'Docente dado de baja correctamente.'
    );
});

router.patch('/docentes/:id', upload.single('foto'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responderEdicion(
        res,
        id,
        () => docentesSA.editarDocente(req.app.locals.db, id, datos),
        'Docente editado correctamente.'
    );
});

router.post('/matriculas', (req, res) => {
    const { id_usuario, id_curso } = req.body || {};
    return responderAlta(res, () => matriculasSA.altaMatricula(
        req.app.locals.db,
        id_usuario,
        id_curso
    ));
});

router.post('/matriculas/:id', (req, res) => {
    const { id } = req.params;
    return responderBaja(
        res,
        () => matriculasSA.bajaMatricula(req.app.locals.db, id),
        'Matrícula cancelada correctamente.'
    );
});

router.patch('/matriculas/:id', (req, res) => {
    const { id } = req.params;
    return responderEdicion(
        res,
        id,
        () => matriculasSA.editarMatricula(req.app.locals.db, id, req.body || {}),
        'Matrícula editada correctamente.'
    );
});

router.post('/usuarios', upload.single('foto'), (req, res) => {
    const datos = req.body || {};
    const { nombre, email, password, confirmar_password } = datos;
    if (password !== confirmar_password) {
        return res.status(400).json({ error: 'Las contraseñas no coinciden.' });
    }

    return responderAlta(res, () => usuariosSA.altaUsuario(
        req.app.locals.db,
        {
            nombre,
            email,
            password,
            foto: req.file ? `uploads/${req.file.filename}` : datos.foto
        }
    ));
});

router.post('/usuarios/:id', (req, res) => {
    const { id } = req.params;
    return responderBaja(
        res,
        () => usuariosSA.bajaUsuario(req.app.locals.db, id),
        'Usuario dado de baja correctamente.'
    );
});

router.patch('/usuarios/:id', upload.single('foto'), (req, res) => {
    const { id } = req.params;
    const datos = { ...(req.body || {}) };
    if (req.file) {
        datos.foto = `uploads/${req.file.filename}`;
    }
    return responderEdicion(
        res,
        id,
        () => usuariosSA.editarUsuario(req.app.locals.db, id, datos),
        'Usuario editado correctamente.'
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

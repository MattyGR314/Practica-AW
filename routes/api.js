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



router.get('/db-check', async (req, res) => {
    try {
        await req.app.locals.db.query('SELECT 1'); // Realiza una consulta simple para verificar la conexión
        res.json({ conectado: true });
    } catch (error) {
        console.error('Error conectando con MariaDB:', error.message);
        res.status(500).json({ conectado: false });
    }
});




module.exports = router;

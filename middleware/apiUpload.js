const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, path.join(__dirname, '../public/uploads/'));
    },
    filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extension = path.extname(file.originalname);
        callback(null, `${file.fieldname}-${uniqueSuffix}${extension}`);
    }
});

const imageExtensions = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/gif': ['.gif'],
    'image/webp': ['.webp']
};

module.exports = multer({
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

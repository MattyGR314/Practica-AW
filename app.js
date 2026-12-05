require('dotenv').config(); //convierte el .env en variables de entorno

const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const apiRoutes = require('./routes/api.js');
const mariadb = require('mariadb');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

app.locals.db = pool;

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    }

}));

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    next();
});

app.use(morgan('dev')); //mostrar peticiones en la consola
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));    //para coger directamente los archivos de public (como el css o las imgenes)

app.get('/', (req, res) => {
    res.redirect('/index');
});

app.use('/administracion', require('./routes/AdministracionRouter.js', app.locals.db));
app.use('/aulas', require('./routes/aulasRouter.js', app.locals.db));
app.use('/docentes', require('./routes/docentesRouter.js', app.locals.db));
app.use('/usuarios', require('./routes/usuariosRouter.js', app.locals.db));
app.use('/cursos', require('./routes/cursosRouter.js', app.locals.db));
app.use('/matriculas', require('./routes/matriculasRouter.js', app.locals.db));
app.use('/api', apiRoutes);
app.use('/' , require('./routes/GeneralRouter.js', app.locals.db));

app.use((req, res) => {
    if (req.originalUrl === '/api' || req.originalUrl.startsWith('/api/') ||
        req.path === '/cursos/cursos' || req.path.startsWith('/cursos/cursos/')) {
        return res.status(404).json({ error: 'Ruta API no encontrada.' });
    }
    res.status(404).render('error', {
        statusCode: 404,
        message: 'Página no encontrada.'
    });
});

app.use((err, req, res, next) => {
    const errorStatus = err.statusCode || err.status;
    const statusCode = Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus < 600
        ? errorStatus
        : 500;
    if (statusCode === 500) {
        console.error(err.stack);
    }
    if (req.originalUrl === '/api' || req.originalUrl.startsWith('/api/') ||
        req.path === '/cursos/cursos' || req.path.startsWith('/cursos/cursos/')) {
        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : err.message
        });
    }
    res.status(statusCode).render('error', {
        statusCode,
        message: statusCode === 500 ? 'Error interno del servidor.' : err.message
    });
});



if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor en http://localhost:${PORT}`);
    });
}

module.exports = app;

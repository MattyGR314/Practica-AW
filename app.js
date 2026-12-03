require('dotenv').config(); //convierte el .env en variables de entorno

const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const apiRoutes = require('./routes/api.js');
const mariadb = require('mariadb');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

app.locals.db = pool;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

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
    res.status(404).render('error', {
        message: 'Página no encontrada.'
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    const statusCode = Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600
        ? err.statusCode
        : 500;
    res.status(statusCode).render('error', {
        message: statusCode === 500 ? 'Error interno del servidor.' : err.message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor en http://localhost:${PORT}`);
    });
}

module.exports = app;

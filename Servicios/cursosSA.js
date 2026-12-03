const cursosQuery = require('../Queries/cursosQuery.js');

async function listarCursos(db) {
    return cursosQuery.listarCursos(db);
}

async function listarCursosActivos(db) {
    const cursos = await cursosQuery.listarCursos(db);
    return cursos.filter((curso) => curso.estado === 'activo');
}

module.exports = { listarCursos, listarCursosActivos };

const docentesQuery = require('../Queries/docentesQuery.js');

async function listarDocentes(db) {
    return docentesQuery.listarDocentes(db);
}

async function listarDocentesActivos(db) {
    const docentes = await docentesQuery.listarDocentes(db);
    return docentes.filter((docente) => docente.estado === 'Activo');
}

module.exports = { listarDocentes, listarDocentesActivos };

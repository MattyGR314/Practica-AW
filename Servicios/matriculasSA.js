const matriculasQuery = require('../Queries/matriculasQuery.js');

async function listarMatriculas(db) {
    return matriculasQuery.listarMatriculas(db);
}

async function altaMatricula(db, idUsuario, idCurso) {
    const id_usuario = Number(idUsuario);
    const id_curso = Number(idCurso);

    if (!Number.isInteger(id_usuario) || id_usuario <= 0 ||
        !Number.isInteger(id_curso) || id_curso <= 0) {
        const error = new Error('Selecciona un alumno y un curso válidos.');
        error.statusCode = 400;
        throw error;
    }

    return matriculasQuery.altaMatricula(db, id_usuario, id_curso);
}

async function bajaMatricula(db, idMatricula) {
    return matriculasQuery.bajaMatricula(db, idMatricula);
}

module.exports = { listarMatriculas, altaMatricula, bajaMatricula };

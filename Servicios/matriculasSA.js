const matriculasQuery = require('../Queries/matriculasQuery.js');

async function listarMatriculas(db) {
    return matriculasQuery.listarMatriculas(db);
}

async function altaMatricula(db, idUsuario, idCurso) {
    const id_usuario = Number(idUsuario);
    const id_curso = Number(idCurso);
    if (!Number.isInteger(id_usuario) || id_usuario <= 0 ||
        !Number.isInteger(id_curso) || id_curso <= 0) {
        const error = new Error('Selecciona un curso válido.');
        error.statusCode = 400;
        throw error;
    }

    return matriculasQuery.altaMatricula(db, id_usuario, id_curso);
}

async function obtenerMatricula(db, idMatricula) {
    return matriculasQuery.obtenerMatricula(db, idMatricula);
}

async function bajaMatricula(db, idMatricula) {
    return matriculasQuery.bajaMatricula(db, idMatricula);
}

async function bajaMatriculaPorUsuario(db, idMatricula, idUsuario) {
    const idMatriculaNumero = Number(idMatricula);
    const idUsuarioNumero = Number(idUsuario);
    if (!Number.isInteger(idMatriculaNumero) || idMatriculaNumero <= 0 ||
        !Number.isInteger(idUsuarioNumero) || idUsuarioNumero <= 0) {
        const error = new Error('Indica una matrícula válida.');
        error.statusCode = 400;
        throw error;
    }

    return matriculasQuery.bajaMatriculaPorUsuario(
        db,
        idMatriculaNumero,
        idUsuarioNumero
    );
}

async function contarMatriculasActivas(db) {
    try {
        const numeroMatriculas = await matriculasQuery.contarMatriculasActivas(db);
        return numeroMatriculas;
    } catch (error) {
        console.error('Error contando matrículas activas:', error);
        throw error;
    }
}

async function listarMatriculasPorUsuario(db, idUsuario) {
    return matriculasQuery.listarMatriculasPorUsuario(db, idUsuario);
}

module.exports = {
    listarMatriculas,
    obtenerMatricula,
    altaMatricula,
    bajaMatricula,
    bajaMatriculaPorUsuario,
    contarMatriculasActivas,
    listarMatriculasPorUsuario
};

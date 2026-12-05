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

async function obtenerMatricula(db, idMatricula) {
    return matriculasQuery.obtenerMatricula(db, idMatricula);
}

async function editarMatricula(db, idMatricula, datos) {
    const id = Number(idMatricula);
    const id_usuario = Number(datos?.id_usuario);
    const id_curso = Number(datos?.id_curso);
    const fecha_matricula = typeof datos?.fecha_matricula === 'string'
        ? datos.fecha_matricula.trim()
        : '';
    const estado = typeof datos?.estado === 'string' ? datos.estado.trim() : '';
    const fecha = new Date(`${fecha_matricula}T00:00:00Z`);
    const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha_matricula) &&
        !Number.isNaN(fecha.getTime()) &&
        fecha.toISOString().slice(0, 10) === fecha_matricula;

    if (!Number.isInteger(id) || id <= 0 ||
        !Number.isInteger(id_usuario) || id_usuario <= 0 ||
        !Number.isInteger(id_curso) || id_curso <= 0 ||
        !fechaValida ||
        (estado !== 'activa' && estado !== 'cancelada')) {
        const error = new Error('Revisa los datos de la matrícula.');
        error.statusCode = 400;
        throw error;
    }

    return matriculasQuery.editarMatricula(
        db,
        id,
        id_usuario,
        id_curso,
        fecha_matricula,
        estado
    );
}

async function bajaMatricula(db, idMatricula) {
    return matriculasQuery.bajaMatricula(db, idMatricula);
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

module.exports = {
    listarMatriculas,
    obtenerMatricula,
    altaMatricula,
    editarMatricula,
    bajaMatricula,
    contarMatriculasActivas
};

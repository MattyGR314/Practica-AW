const aulasQuery = require('../Queries/aulasQuery.js');
const cursosQuery = require('../Queries/cursosQuery.js');


async function listarAulas(db) {
    const aulas = await aulasQuery.listarAulas(db);
    let aulasActivas = [];
    aulas.forEach((aula) => {
        if (aula.estado === 'activa') {
            aulasActivas.push(aula);
        }
    });
    return aulasActivas;
}

async function listarAulasInact(db) {
    return aulas = await aulasQuery.listarAulas(db);
}

async function obtenerAula(db, id) {
    return aulasQuery.obtenerAula(db, id);
}

async function altaAula(db, nombre, edificio, planta, capacidad, equipamiento, imagen) {
    const camposTexto = [nombre, edificio, planta, equipamiento];
    const capacidadNumero = Number(capacidad);
    if (!camposTexto.every((campo) => typeof campo === 'string' && campo.trim()) ||
        !Number.isInteger(capacidadNumero) || capacidadNumero <= 0 ||
        (imagen != null && typeof imagen !== 'string')) {
        const error = new Error('Completa todos los campos con valores válidos.');
        error.statusCode = 400;
        throw error;
    }
    return aulasQuery.altaAula(
        db,
        nombre,
        edificio,
        planta,
        capacidadNumero,
        equipamiento,
        imagen || null
    );
}

async function bajaAula(db, id_aula) {
    const cursosVinculados = await cursosQuery.obtenerCursoPorAula(db, id_aula);
    if (Number(cursosVinculados) > 0) {
        const error = new Error('El aula tiene cursos vinculados y no se puede dar de baja.');
        error.statusCode = 409;
        throw error;
    }

    return aulasQuery.bajaAula(db, id_aula);
}

async function editarAula(db, id_aula, datos) {
    const camposTexto = [datos.nombre, datos.edificio, datos.planta, datos.equipamiento];
    const capacidadNumero = Number(datos.capacidad);
    if (datos.estado !== 'activa' && datos.estado !== 'inactiva') {
        const error = new Error('El estado debe ser activa o inactiva.');
        error.statusCode = 400;
        throw error;
    }
    if (!camposTexto.every((campo) => typeof campo === 'string' && campo.trim()) ||
        !Number.isInteger(capacidadNumero) || capacidadNumero <= 0 ||
        (datos.foto != null && typeof datos.foto !== 'string')) {
        const error = new Error('Completa todos los campos con valores válidos.');
        error.statusCode = 400;
        throw error;
    }
    return aulasQuery.editarAula(
        db,
        id_aula,
        datos.nombre,
        datos.edificio,
        datos.planta,
        capacidadNumero,
        datos.equipamiento,
        datos.estado,
        datos.foto || null
    );
}

async function contarAulasActivas(db) {
    try {
        const numeroAulas = await aulasQuery.contarAulasActivas(db);
        return numeroAulas;
    } catch (error) {
        console.error('Error contando aulas activas:', error);
        throw error;
    }
}

 
module.exports = {
    listarAulas,
    listarAulasInact,
    altaAula,
    bajaAula,
    editarAula,
    obtenerAula,
    contarAulasActivas
};
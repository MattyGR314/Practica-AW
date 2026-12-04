const aulasQuery = require('../Queries/aulasQuery.js');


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

async function altaAula(db, nombre, edificio, planta, capacidad, equipamiento, imagen) {
    const camposTexto = [nombre, edificio, planta, equipamiento, imagen];
    const capacidadNumero = Number(capacidad);
    if (!camposTexto.every((campo) => typeof campo === 'string' && campo.trim()) ||
        !Number.isInteger(capacidadNumero) || capacidadNumero <= 0) {
        const error = new Error('Completa todos los campos con valores válidos.');
        error.statusCode = 400;
        throw error;
    }
    return aulasQuery.altaAula(db, nombre, edificio, planta, capacidadNumero, equipamiento, imagen);
}

async function bajaAula(db, id_aula) {
    return aulasQuery.bajaAula(db, id_aula);
}
 
module.exports = {
    listarAulas,
    listarAulasInact,
    altaAula,
    bajaAula
};
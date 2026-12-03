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

async function altaAula(db, nombre, edificio, planta, capacidad, equipamiento) {
    if(!nombre || !edificio || !planta || !capacidad || capacidad == 0|| !equipamiento) {
        throw new Error('Todos los campos son obligatorios');

    }
    return await aulasQuery.altaAula(db, nombre, edificio, planta, capacidad, equipamiento);
}

module.exports = {
    listarAulas,
    listarAulasInact,
    altaAula
};
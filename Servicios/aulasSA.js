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

module.exports = {
    listarAulas,
    listarAulasInact
};
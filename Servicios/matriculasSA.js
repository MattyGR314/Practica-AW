const matriculasQuery = require('../Queries/matriculasQuery.js');

async function listarMatriculas(db) {
    return matriculasQuery.listarMatriculas(db);
}

module.exports = { listarMatriculas };

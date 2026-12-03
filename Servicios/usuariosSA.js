const usuariosQuery = require('../Queries/usuariosQuery.js');

async function listarUsuarios(db) {
    return usuariosQuery.listarUsuarios(db);
}

module.exports = { listarUsuarios };

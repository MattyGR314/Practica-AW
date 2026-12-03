const usuariosQuery = require('../Queries/usuariosQuery.js');

async function listarUsuarios(db) {
    return usuariosQuery.listarUsuarios(db);
}

async function altaUsuario(db, datos) {
    const nombre = typeof datos?.nombre === 'string' ? datos.nombre.trim() : '';
    const email = typeof datos?.email === 'string' ? datos.email.trim().toLowerCase() : '';
    const password = typeof datos?.password === 'string' ? datos.password : '';

    if (!nombre || nombre.length > 100 ||
        !email || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !password || password.length > 255) {
        const error = new Error('Revisa el nombre, el email y la contraseña.');
        error.statusCode = 400;
        throw error;
    }

    try {
        return await usuariosQuery.altaUsuario(db, { nombre, email, password });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            const duplicado = new Error('Ya existe un usuario con ese email.');
            duplicado.statusCode = 409;
            throw duplicado;
        }
        throw error;
    }
}

module.exports = { listarUsuarios, altaUsuario };

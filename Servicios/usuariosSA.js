const usuariosQuery = require('../Queries/usuariosQuery.js');

async function listarUsuarios(db) {
    return usuariosQuery.listarUsuarios(db);
}

async function altaUsuario(db, datos) {
    const nombre = typeof datos?.nombre === 'string' ? datos.nombre.trim() : '';
    const email = typeof datos?.email === 'string' ? datos.email.trim().toLowerCase() : '';
    const password = typeof datos?.password === 'string' ? datos.password : '';
    const foto = typeof datos?.foto === 'string' ? datos.foto.trim() : '';
    const fotoRelativa = !foto ||
        (!foto.startsWith('/') &&
            !foto.startsWith('\\') &&
            !/^[a-z][a-z\d+.-]*:/i.test(foto) &&
            !foto.split(/[\\/]/).includes('..'));

    if (!nombre || nombre.length > 100 ||
        !email || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !password || password.length > 255 || foto.length > 255 || !fotoRelativa) {
        const error = new Error('Revisa los campos obligatorios y sus longitudes.');
        error.statusCode = 400;
        throw error;
    }

    try {
        return await usuariosQuery.altaUsuario(db, {
            nombre,
            email,
            password,
            foto: foto || null
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            const duplicado = new Error('Ya existe un usuario con ese email.');
            duplicado.statusCode = 409;
            throw duplicado;
        }
        throw error;
    }
}

async function obtenerUsuario(db, idUsuario) {
    return usuariosQuery.obtenerUsuario(db, idUsuario);
}

async function listarRoles(db) {
    return usuariosQuery.listarRoles(db);
}

async function editarUsuario(db, idUsuario, datos) {
    const id = Number(idUsuario);
    const nombre = typeof datos?.nombre === 'string' ? datos.nombre.trim() : '';
    const email = typeof datos?.email === 'string' ? datos.email.trim().toLowerCase() : '';
    const rol = typeof datos?.rol === 'string' ? datos.rol.trim() : '';
    const activo = Number(datos?.activo);
    const fotoEnviada = typeof datos?.foto === 'string' ? datos.foto.trim() : '';
    const fotoValida = !fotoEnviada ||
        (!fotoEnviada.startsWith('/') &&
            !fotoEnviada.startsWith('\\') &&
            !/^[a-z][a-z\d+.-]*:/i.test(fotoEnviada) &&
            !fotoEnviada.split(/[\\/]/).includes('..') &&
            fotoEnviada.length <= 255);

    const errorValidacion = (mensaje, statusCode) => {
        const error = new Error(mensaje);
        error.statusCode = statusCode || 400;
        return error;
    };

    if (!Number.isInteger(id) || id <= 0 ||
        !nombre || nombre.length > 100 ||
        !email || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !rol || ![0, 1].includes(activo) || !fotoValida) {
        throw errorValidacion('Revisa los campos obligatorios y sus longitudes.');
    }

    const usuarioActual = await usuariosQuery.obtenerUsuario(db, id);
    if (!usuarioActual) {
        throw errorValidacion('Usuario no encontrado.', 404);
    }

    const roles = await usuariosQuery.listarRoles(db);
    if (!roles.includes(rol)) {
        throw errorValidacion('Selecciona un rol existente.');
    }

    try {
        return await usuariosQuery.editarUsuario(db, id, {
            nombre,
            email,
            foto: fotoEnviada || usuarioActual.foto || null,
            rol,
            activo
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw errorValidacion('Ya existe un usuario con ese email.', 409);
        }
        throw error;
    }
}

async function bajaUsuario(db, idUsuario) {
    return usuariosQuery.bajaUsuario(db, idUsuario);
}

async function contarUsuariosActivos(db) {
    try {
        const numeroUsuarios = await usuariosQuery.contarUsuariosActivos(db);
        return numeroUsuarios;
    } catch (error) {
        console.error('Error contando usuarios activos:', error);
        throw error;
    }
}

module.exports = {
    listarUsuarios,
    obtenerUsuario,
    listarRoles,
    altaUsuario,
    editarUsuario,
    bajaUsuario,
    contarUsuariosActivos
};

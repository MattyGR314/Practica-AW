const docentesQuery = require('../Queries/docentesQuery.js');

async function listarDocentes(db) {
    return docentesQuery.listarDocentes(db);
}

async function listarDocentesActivos(db) {
    const docentes = await docentesQuery.listarDocentes(db);
    return docentes.filter((docente) => docente.estado === 'Activo');
}

async function altaDocente(db, datos) {
    const texto = (valor) => typeof valor === 'string' ? valor.trim() : '';
    const nombre = texto(datos?.nombre);
    const email = texto(datos?.email).toLowerCase();
    const especialidad = texto(datos?.especialidad);
    const telefono = texto(datos?.telefono);
    const foto = texto(datos?.foto);
    const fotoRelativa = !foto ||
        (!foto.startsWith('/') &&
            !foto.startsWith('\\') &&
            !/^[a-z][a-z\d+.-]*:/i.test(foto) &&
            !foto.split(/[\\/]/).includes('..'));

    if (!nombre || nombre.length > 100 ||
        !email || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !especialidad || especialidad.length > 100 ||
        telefono.length > 20 || foto.length > 255 || !fotoRelativa) {
        const error = new Error('Revisa los campos obligatorios y sus longitudes.');
        error.statusCode = 400;
        throw error;
    }

    try {
        return await docentesQuery.altaDocente(db, {
            nombre,
            email,
            especialidad,
            telefono: telefono || null,
            foto: foto || null
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            const duplicado = new Error('Ya existe un docente con ese email.');
            duplicado.statusCode = 409;
            throw duplicado;
        }
        throw error;
    }
}

async function bajaDocente(db, idDocente) {
    return docentesQuery.bajaDocente(db, idDocente);
}

module.exports = { listarDocentes, listarDocentesActivos, altaDocente, bajaDocente };

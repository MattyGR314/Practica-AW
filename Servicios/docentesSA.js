const docentesQuery = require('../Queries/docentesQuery.js');
const cursosQuery = require('../Queries/cursosQuery.js');

async function listarDocentes(db) {
    return docentesQuery.listarDocentes(db);
}

async function listarDocentesActivos(db) {
    const docentes = await docentesQuery.listarDocentes(db);
    return docentes.filter((docente) => docente.estado === 'Activo');
}

async function listarDocentesActivosConCursos(db) {
    const [docentes, cursos] = await Promise.all([
        docentesQuery.listarDocentes(db),
        cursosQuery.listarCursosActivosPorDocente(db)
    ]);
    const cursosPorDocente = new Map();

    cursos.forEach((curso) => {
        const idDocente = String(curso.id_docente);
        if (!cursosPorDocente.has(idDocente)) {
            cursosPorDocente.set(idDocente, []);
        }
        cursosPorDocente.get(idDocente).push(curso.nombre);
    });

    return docentes
        .filter((docente) => docente.estado === 'Activo')
        .map((docente) => ({
            ...docente,
            cursos: cursosPorDocente.get(String(docente.id)) || []
        }));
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

async function obtenerDocente(db, idDocente) {
    return docentesQuery.obtenerDocente(db, idDocente);
}

async function editarDocente(db, idDocente, datos) {
    const texto = (valor) => typeof valor === 'string' ? valor.trim() : '';
    const id = Number(idDocente);
    const nombre = texto(datos?.nombre);
    const email = texto(datos?.email).toLowerCase();
    const especialidad = texto(datos?.especialidad);
    const telefono = texto(datos?.telefono);
    const activo = Number(datos?.activo);
    const fotoEnviada = texto(datos?.foto);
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
        !especialidad || especialidad.length > 100 ||
        telefono.length > 20 || ![0, 1].includes(activo) || !fotoValida) {
        throw errorValidacion('Revisa los campos obligatorios y sus longitudes.');
    }

    const docenteActual = await docentesQuery.obtenerDocente(db, id);
    if (!docenteActual) {
        throw errorValidacion('Docente no encontrado.', 404);
    }

    try {
        return await docentesQuery.editarDocente(db, id, {
            nombre,
            email,
            especialidad,
            telefono: telefono || null,
            foto: fotoEnviada || docenteActual.foto || null,
            activo
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw errorValidacion('Ya existe un docente con ese email.', 409);
        }
        throw error;
    }
}

async function bajaDocente(db, idDocente) {

    const contador = await cursosQuery.obtenerCursoPorDocente(db, idDocente);

    if(Number(contador) === 0){
        console.log("num", contador);
        return await docentesQuery.bajaDocente(db, idDocente);
    }
    else{
        const error = new Error('El docente tiene cursos activos.');
        error.statusCode = 409;
        throw error;
    }
    
}

async function contarDocentesActivos(db) {
    try {
        const numeroDocentes = await docentesQuery.contarDocentesActivos(db);
        return numeroDocentes;
    } catch (error) {
        console.error('Error contando docentes activos:', error);
        throw error;
    }
}

module.exports = {
    listarDocentes,
    listarDocentesActivos,
    listarDocentesActivosConCursos,
    obtenerDocente,
    altaDocente,
    editarDocente,
    bajaDocente,
    contarDocentesActivos
};

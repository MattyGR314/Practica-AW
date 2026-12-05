const cursosQuery = require('../Queries/cursosQuery.js');

async function listarCursos(db) {
    return cursosQuery.listarCursos(db);
}

async function listarCursosActivos(db) {
    const cursos = await cursosQuery.listarCursos(db);
    return cursos.filter((curso) => curso.estado === 'activo');
}

async function altaCurso(db, datos) {
    const texto = (valor) => typeof valor === 'string' ? valor.trim() : '';
    const id_docente = Number(datos?.id_docente);
    const id_aula = Number(datos?.id_aula);
    const plazas = Number(datos?.plazas);
    const nombre = texto(datos?.nombre);
    const fecha_inicio = texto(datos?.fecha_inicio);
    const fecha_fin = texto(datos?.fecha_fin);
    const descripcion = texto(datos?.descripcion);
    const horario = texto(datos?.horario);
    const imagen = texto(datos?.imagen);

    const errorValidacion = (mensaje) => {
        const error = new Error(mensaje);
        error.statusCode = 400;
        return error;
    };

    if (!Number.isInteger(id_docente) || id_docente <= 0 ||
        !Number.isInteger(id_aula) || id_aula <= 0 ||
        !nombre || nombre.length > 100 ||
        !Number.isInteger(plazas) || plazas <= 0 ||
        horario.length > 100 || imagen.length > 255) {
        throw errorValidacion('Completa los campos obligatorios con valores válidos.');
    }

    const imagenRelativa = !imagen ||
        (!imagen.startsWith('/') &&
            !imagen.startsWith('\\') &&
            !/^[a-z][a-z\d+.-]*:/i.test(imagen) &&
            !imagen.split(/[\\/]/).includes('..'));
    if (!imagenRelativa) {
        throw errorValidacion('La imagen debe ser una ruta relativa válida.');
    }

    const fechaInicio = new Date(`${fecha_inicio}T00:00:00Z`);
    const fechaFin = new Date(`${fecha_fin}T00:00:00Z`);
    const fechaInicioValida = !Number.isNaN(fechaInicio.getTime()) &&
        fechaInicio.toISOString().slice(0, 10) === fecha_inicio;
    const fechaFinValida = !Number.isNaN(fechaFin.getTime()) &&
        fechaFin.toISOString().slice(0, 10) === fecha_fin;

    if (!fechaInicioValida || !fechaFinValida || fecha_fin < fecha_inicio) {
        throw errorValidacion('Indica un rango de fechas válido.');
    }

    const relaciones = await cursosQuery.obtenerDatosAlta(db, id_docente, id_aula);
    if (!relaciones) {
        throw errorValidacion('El docente o el aula seleccionados no existen.');
    }
    if (Number(relaciones.docenteActivo) !== 1 || relaciones.estadoAula !== 'activa') {
        throw errorValidacion('El docente y el aula deben estar activos.');
    }
    if (plazas > Number(relaciones.capacidad)) {
        throw errorValidacion('Las plazas del curso no pueden superar la capacidad del aula.');
    }

    return cursosQuery.altaCurso(db, {
        id_docente,
        id_aula,
        nombre,
        descripcion: descripcion || null,
        fecha_inicio,
        fecha_fin,
        horario: horario || null,
        plazas,
        imagen: imagen || null
    });
}

async function editarCurso(db, idCurso, datos) {
    const texto = (valor) => typeof valor === 'string' ? valor.trim() : '';
    const id = Number(idCurso);
    const id_docente = Number(datos?.id_docente);
    const id_aula = Number(datos?.id_aula);
    const plazas = Number(datos?.plazas);
    const nombre = texto(datos?.nombre);
    const fecha_inicio = texto(datos?.fecha_inicio);
    const fecha_fin = texto(datos?.fecha_fin);
    const descripcion = texto(datos?.descripcion);
    const horario = texto(datos?.horario);
    const estado = texto(datos?.estado);
    const errorValidacion = (mensaje, statusCode) => {
        const error = new Error(mensaje);
        error.statusCode = statusCode || 400;
        return error;
    };

    if (!Number.isInteger(id) || id <= 0 ||
        !Number.isInteger(id_docente) || id_docente <= 0 ||
        !Number.isInteger(id_aula) || id_aula <= 0 ||
        !nombre || nombre.length > 100 ||
        !Number.isInteger(plazas) || plazas <= 0 ||
        horario.length > 100 ||
        (estado !== 'activo' && estado !== 'inactivo')) {
        throw errorValidacion('Completa los campos del curso con valores válidos.');
    }

    const fechaInicio = new Date(`${fecha_inicio}T00:00:00Z`);
    const fechaFin = new Date(`${fecha_fin}T00:00:00Z`);
    const fechaInicioValida = !Number.isNaN(fechaInicio.getTime()) &&
        fechaInicio.toISOString().slice(0, 10) === fecha_inicio;
    const fechaFinValida = !Number.isNaN(fechaFin.getTime()) &&
        fechaFin.toISOString().slice(0, 10) === fecha_fin;
    if (!fechaInicioValida || !fechaFinValida || fecha_fin < fecha_inicio) {
        throw errorValidacion('Indica un rango de fechas válido.');
    }

    const cursoActual = await cursosQuery.obtenerCurso(db, id);
    if (!cursoActual) {
        throw errorValidacion('Curso no encontrado.', 404);
    }

    const relaciones = await cursosQuery.obtenerDatosAlta(db, id_docente, id_aula);
    if (!relaciones) {
        throw errorValidacion('El docente o el aula seleccionados no existen.', 404);
    }
    if (estado === 'activo' &&
        (Number(relaciones.docenteActivo) !== 1 || relaciones.estadoAula !== 'activa')) {
        throw errorValidacion('Un curso activo necesita un docente y un aula activos.', 409);
    }
    if (plazas > Number(relaciones.capacidad)) {
        throw errorValidacion('Las plazas del curso no pueden superar la capacidad del aula.');
    }

    const imagen = texto(datos?.imagen) || cursoActual.imagen || null;
    if (imagen && (imagen.startsWith('/') ||
        imagen.startsWith('\\') ||
        /^[a-z][a-z\d+.-]*:/i.test(imagen) ||
        imagen.split(/[\\/]/).includes('..') ||
        imagen.length > 255)) {
        throw errorValidacion('La imagen debe ser una ruta relativa válida.');
    }

    return cursosQuery.editarCurso(db, id, {
        id_docente,
        id_aula,
        nombre,
        descripcion: descripcion || null,
        fecha_inicio,
        fecha_fin,
        horario: horario || null,
        plazas,
        estado,
        imagen
    });
}

async function detallesCurso(db, idCurso) {
    return cursosQuery.obtenerDatosCurso(db, idCurso);
}

async function bajaCurso(db, idCurso) {
    return cursosQuery.bajaCurso(db, idCurso);
}

async function contarCursosActivos(db) {
    try {
        const numeroCursos = await cursosQuery.contarCursosActivos(db);
        return numeroCursos;
    } catch (error) {
        console.error('Error contando cursos activos:', error);
        throw error;
    }       
}

module.exports = {
    listarCursos,
    listarCursosActivos,
    altaCurso,
    editarCurso,
    bajaCurso,
    detallesCurso,
    obtenerCurso: cursosQuery.obtenerCurso,
    contarCursosActivos
};

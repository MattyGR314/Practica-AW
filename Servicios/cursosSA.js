const cursosQuery = require('../Queries/cursosQuery.js');
const docentesQuery = require('../Queries/docentesQuery.js');
const aulasQuery = require('../Queries/aulasQuery.js');
const matriculasQuery = require('../Queries/matriculasQuery.js');

async function listarCursos(db) {
    return cursosQuery.listarCursos(db);
}

async function listarCursosActivos(db) {
    const cursos = await cursosQuery.listarCursos(db);
    return cursos.filter((curso) => curso.estado === 'activo');
}

async function altaCurso(db, datos) {
    try {
    
    

    let idNuevo = -1;
    const fechaInicio = new Date(`${datos.fecha_inicio}T00:00:00Z`);
    const fechaFin = new Date(`${datos.fecha_fin}T00:00:00Z`);
    const fechaInicioValida = !Number.isNaN(fechaInicio.getTime()) &&
        fechaInicio.toISOString().slice(0, 10) === datos.fecha_inicio;
    const fechaFinValida = !Number.isNaN(fechaFin.getTime()) &&
        fechaFin.toISOString().slice(0, 10) === datos.fecha_fin;

    if (!fechaInicioValida || !fechaFinValida || fechaFin < fechaInicio) {
        const error = new Error('Indica un rango de fechas válido.');
        error.statusCode = 400;
        throw error;
        return idNuevo;
    }
    
    const aula = await aulasQuery.obtenerAula(db, datos.id_aula);
    const docente = await docentesQuery.obtenerDocente(db, datos.id_docente);
    console.log('Aula obtenida:', aula.activo);
    console.log('Docente obtenido:', docente.activo);

    if (!aula || !docente) {
        const error = new Error('Indica un rango de fechas válido.');
        error.statusCode = 400;
        throw error;
    }

    if (!docente.activo || !aula.estado) {  //es aula.estado, no aula.activo
        const error = new Error('El docente o el aula no están activos.');
        error.statusCode = 400;
        throw error;
    }
    if (datos.plazas > Number(aula.capacidad)) {
        const error = new Error('Las plazas del curso no pueden superar la capacidad del aula.');
        error.statusCode = 400;
        throw error;
    }

    return cursosQuery.altaCurso(db, {
        id_docente: datos.id_docente,
        id_aula: datos.id_aula,
        nombre: datos.nombre,
        descripcion: datos.descripcion || null,
        fecha_inicio: datos.fecha_inicio,
        fecha_fin: datos.fecha_fin,
        horario: datos.horario || null,
        plazas: datos.plazas,
        imagen: datos.imagen || null
    });
    }
    catch (error) {
        console.error('Error al dar de alta el curso:', error);
        throw error;
    }   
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

    const aula = await aulasQuery.obtenerAula(db, datos.id_aula);
    const docente = await docentesQuery.obtenerDocente(db, datos.id_docente);

    if (!aula || !docente) {
        const error = new Error('El docente o el aula seleccionados no existen.');
        error.statusCode = 404;
        throw error;
    }

    if (!docente.activo || aula.estado !== 'activa') {
        const error = new Error('Docente o aula inactivos');
        error.statusCode = 400;
        throw error;
        return idNuevo;
    }
    if (estado === 'activo' &&
        (Number(docente.activo) !== 1 || aula.estado !== 'activa')) {
        throw errorValidacion('Un curso activo necesita un docente y un aula activos.', 409);
    }
    if (plazas > Number(aula.capacidad)) {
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
    const matriculasActivas = await matriculasQuery.contarMatriculasPorCurso(db, idCurso);
    if (Number(matriculasActivas) > 0) {
        const error = new Error(
            'No se puede dar de baja el curso porque tiene alumnos matriculados activos.'
        );
        error.statusCode = 409;
        throw error;
    }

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

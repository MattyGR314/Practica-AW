const cursoContainer = document.querySelector('#listacurso');
if (!cursoContainer) {
    console.error('No se encontró el contenedor #listacurso.');
} else {
    cargarCurso();
}

async function cargarCurso() {
    const idCurso = new URLSearchParams(window.location.search).get('idCurso');
    if (!idCurso) {
        mostrarError('Indica el curso que quieres consultar.');
        return;
    }

    try {
        const respuesta = await fetch(`/api/cursos/detalles/${encodeURIComponent(idCurso)}`, {
            headers: { Accept: 'application/json' }
        });
        const curso = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(curso.error || 'No se pudo cargar el curso.');
        }
        mostrarCurso(curso);
    } catch (error) {
        console.error('Error cargando el curso:', error);
        mostrarError(error.message || 'No se pudo cargar el curso.');
    }
}

function mostrarError(mensaje) {
    const error = document.createElement('li');
    error.setAttribute('role', 'alert');
    error.textContent = mensaje;
    cursoContainer.append(error);
}

function mostrarCurso(curso) {
    document.title = `Curso ${curso.nombre}`;
    const titulo = document.querySelector('#titulo-curso');
    if (titulo) {
        titulo.textContent = `Curso ${curso.nombre}`;
    }
    const migas = document.querySelector('#miga-curso');
    if (migas) {
        migas.textContent = `Curso ${curso.nombre}`;
    }

    const imagen = document.createElement('img');

    const rutaFoto = curso.imagen || 'img/icons/caret-right-square.svg';
    imagen.src = rutaFoto.startsWith('/') ? rutaFoto : `/${rutaFoto}`;
    imagen.alt = `Imagen del curso ${curso.nombre}`;
    cursoContainer.append(imagen);

    const datos = [
        ['Id', curso.id_curso],
        ['Nombre', curso.nombre],
        ['Descripción', curso.descripcion],
        ['Docente responsable', curso.docente],
        ['Aula asignada', curso.aula],
        ['Fecha de inicio', curso.fecha_inicio],
        ['Fecha de finalización', curso.fecha_fin],
        ['Horario', curso.horario],
        ['Número máximo de plazas', curso.plazas],
        ['Estado', curso.estado]
    ];

    datos.forEach(([etiqueta, valor]) => {
        const elemento = document.createElement('li');
        elemento.textContent = `${etiqueta}: ${valor}`;
        cursoContainer.append(elemento);
    });
}

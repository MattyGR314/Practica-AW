const cursoContainer = document.querySelector('#listacurso');
const curso = JSON.parse(cursoContainer?.dataset.cursos || 'null');
//LE PASA EL CURSO QUE ES POR LA URL Y AQUI LO PILLA 
if (!cursoContainer) {
    console.error('No se encontró el contenedor #listacurso.');
} else if (!curso) {
    console.error('No se encontraron datos de cursos.');
} else {
    mostrarCurso(curso);
}

function mostrarCurso(curso) {  //monta la página desde 0 del cursod e forma dinámica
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
        ['Fecha de inicio', curso.fechaInicio],
        ['Fecha de finalización', curso.fechaFin],
        ['Horario', curso.horario],
        ['Número máximo de plazas', curso.maxPlazas],
        ['Estado', curso.estado]
    ];

    datos.forEach(([etiqueta, valor]) => {
        const elemento = document.createElement('li');
        elemento.textContent = `${etiqueta}: ${valor}`;
        cursoContainer.append(elemento);
    });
}

//LO QUE NO ENTIENDO ES COMO SABE JS QUE QUIERO QUE SE PONGA JUSTO DEBAJE DEL UL????
const cursoContainer = document.querySelector('#listacursos');

if (!cursoContainer) {
    console.error('No se encontró el contenedor #listacursos.');
} else {
    window.cargarListaJson(cursoContainer, '/api/cursos/admin', mostrarCursoEnLista);
}

function mostrarCursoEnLista(curso) {
    const elemento = document.createElement('li');
    elemento.dataset.searchName = String(curso.nombre || '');
    const divlista = document.createElement('div');
    const divinfo = document.createElement('div');
    const divimg = document.createElement('div');
    const divbotones = document.createElement('div');

    divlista.classList.add('lista', 'lista-con-imagen');
    divinfo.classList.add('info');
    divimg.classList.add('imagen');
    divbotones.classList.add('botonesadmin');

    const imagen = document.createElement('img');
    const rutaImagen = curso.img || 'img/icons/caret-right-square.svg';
    imagen.src = rutaImagen.startsWith('/') ? rutaImagen : `/${rutaImagen}`;
    imagen.alt = `Imagen del curso ${curso.nombre}`;
    divimg.append(imagen);
    divlista.append(divimg);

    const id = document.createElement('h3');
    id.textContent = `Id: ${curso.id}`;
    divinfo.append(id);
    const nombre = document.createElement('p');
    nombre.textContent = `Nombre: ${curso.nombre}`;
    divinfo.append(nombre);
    const descripcion = document.createElement('p');
    descripcion.textContent = `Descripción: ${curso.descripcion || 'Sin descripción'}`;
    divinfo.append(descripcion);
    const docente = document.createElement('p');
    docente.textContent = `Docente responsable: ${curso.docente}`;
    divinfo.append(docente);
    const aula = document.createElement('p');
    aula.textContent = `Aula: ${curso.aula}`;
    divinfo.append(aula);
    const fechaInicio = document.createElement('p');
    fechaInicio.textContent = `Fecha de inicio: ${curso.fechaInicio}`;
    divinfo.append(fechaInicio);
    const fechaFin = document.createElement('p');
    fechaFin.textContent = `Fecha de finalización: ${curso.fechaFin}`;
    divinfo.append(fechaFin);
    const horario = document.createElement('p');
    horario.textContent = `Horario: ${curso.horario || 'Sin especificar'}`;
    divinfo.append(horario);
    const plazas = document.createElement('p');
    plazas.textContent = `Número máximo de plazas: ${curso.maxPlazas}`;
    divinfo.append(plazas);
    const plazasOcupadas = document.createElement('p');
    plazasOcupadas.textContent = `Plazas ocupadas: ${curso.plazasOcupadas}`;
    divinfo.append(plazasOcupadas);
    const estado = document.createElement('p');
    estado.textContent = `Estado: ${curso.estado}`;
    divinfo.append(estado);

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.addEventListener('click', () => {
        window.location.href = `/cursos/editar?id=${curso.id}`;
    });
    divbotones.append(botonEditar);

    if (curso.estado === 'activo') {
        const botonBaja = document.createElement('button');
        botonBaja.type = 'button';
        botonBaja.textContent = 'Dar de Baja';
        botonBaja.addEventListener('click', () => {
            window.darDeBajaEntidad(`/api/cursos/${curso.id}`, 'el curso', 'DELETE');
        });
        divbotones.append(botonBaja);
    }

    divlista.append(divinfo, divbotones);
    elemento.append(divlista);
    cursoContainer.append(elemento);
}
const docenteContainer = document.querySelector('#lista-docentes');

if (!docenteContainer) {
    console.error('No se encontró el contenedor #lista-docentes.');
} else {
    const docentes = JSON.parse(docenteContainer.dataset.docentes || '[]');
    docentes.forEach(mostrarDocenteEnLista);
}

function mostrarDocenteEnLista(docente) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    elemento.dataset.searchName = String(docente.nombre || '');
    const divlista = document.createElement('div');
    const divimagen = document.createElement('div');
    const divinfo = document.createElement('div');
    const divdocenteinfo = document.createElement('div');
    const divbotones = document.createElement('div');

    divbotones.classList.add('botonesadmin');
    divimagen.classList.add('imagen');
    divinfo.classList.add('info');
    divdocenteinfo.classList.add('docenteinfo');

    divlista.classList.add('lista');
    divlista.classList.add('lista-con-imagen');

    const id = document.createElement('h3');
    id.textContent = `Id: ${docente.id}`;
    divinfo.append(id);
    //SECCION DE DIVDOCENTE INFO
    const nombre = document.createElement('h3');
    nombre.textContent = docente.nombre;
    divdocenteinfo.append(nombre);
    const especialidad = document.createElement('p');
    especialidad.textContent = `Especialidad: ${docente.especialidad}`;
    divdocenteinfo.append(especialidad);
    const correo = document.createElement('p');
    correo.textContent = docente.correo;
    divdocenteinfo.append(correo);
    const tlf = document.createElement('p');
    tlf.textContent = docente.telefono;
    divdocenteinfo.append(tlf);
    divinfo.append(divdocenteinfo);

    const estado = document.createElement('p');
    estado.textContent = `Estado: ${docente.estado}`;
    divinfo.append(estado);
    //SECCION DE DIVIMG
    const imagen = document.createElement('img');
    if(!docente.img || docente.img.trim() === '') {
        docente.img = 'img/icons/person-vcard.svg';
    }
    imagen.src = ('/' + docente.img );
    imagen.alt = ` ${docente.nombre}`;

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.addEventListener('click', () => {
        window.location.href = `/docentes/editar?id=${docente.id}`;
    });

    divbotones.append(botonEditar);
    if (docente.estado === 'Activo') {
        const botonBaja = document.createElement('button');
        botonBaja.type = 'button';
        botonBaja.textContent = 'Dar de Baja';
        botonBaja.addEventListener('click', () => {
            window.darDeBajaEntidad(`/docentes/docentes/${docente.id}`, 'el docente');
        });
        divbotones.append(botonBaja);
    }
    

    divimagen.append(imagen);
    divlista.append(divimagen);
    divlista.append(divinfo);
    divlista.append(divbotones);

    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    docenteContainer.append(elemento);
}
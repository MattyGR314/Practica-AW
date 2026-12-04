const docenteContainer = document.querySelector('#lista-docentes');

if (!docenteContainer) {
    console.error('No se encontró el contenedor #lista-docentes.');
} else {
    const docentes = JSON.parse(docenteContainer.dataset.docentes || '[]');
    docentes.forEach(mostrarDocenteEnLista);
}

function mostrarDocenteEnLista(docente) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    const divlista = document.createElement('div');
    const divimagen = document.createElement('div');
    const divinfo = document.createElement('div');
    const divdocenteinfo = document.createElement('div');
    const img = document.createElement('img');
    img.src = "../img/icons/journal-richtext.svg";
    
    img.alt = ` ${docente.nombre}`;


    divimagen.classList.add('imagen');
    divinfo.classList.add('info');
    divdocenteinfo.classList.add('docenteinfo');

    divlista.classList.add('lista');
    divlista.classList.add('lista-con-imagen');

    const nombre = document.createElement('h3');
    nombre.textContent = docente.nombre;
    nombre.insertBefore(img, nombre.firstChild);
    divinfo.append(nombre);
    //SECCION DE DIVDOCENTE INFO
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
    const rutaFoto = docente.img || 'img/icons/person-vcard.svg';
    imagen.src = rutaFoto.startsWith('/') ? rutaFoto : `/${rutaFoto}`;
    imagen.alt = ` ${docente.nombre}`;
    divimagen.append(imagen);
    divlista.append(divimagen);
    divlista.append(divinfo);


    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    docenteContainer.append(elemento);
}
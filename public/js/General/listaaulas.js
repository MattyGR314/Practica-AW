const aulaContainer = document.querySelector('#lista-aulas');

if (!aulaContainer) {
    console.error('No se encontró el contenedor #lista-aulas.');
} else {
    window.cargarListaJson(
        aulaContainer,
        '/api/aulas/lista',
        mostrarAulaEnLista,
        'No hay aulas disponibles.'
    );
}

function mostrarAulaEnLista(aula) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    const divlista = document.createElement('div');
    const divimagen = document.createElement('div');
    const divinfo = document.createElement('div');
    const imagen = document.createElement('img');
    const rutaFoto = aula.foto || 'img/icons/bank.svg';
    imagen.src = rutaFoto.startsWith('/') ? rutaFoto : `/${rutaFoto}`;
    imagen.alt = `Imagen del aula ${aula.nombre}`;

    divimagen.classList.add('imagen');
    divinfo.classList.add('info');
    divlista.classList.add('lista', 'lista-con-imagen');
    divimagen.append(imagen);

    const nombre = document.createElement('h3');
    nombre.textContent = aula.nombre;

    divinfo.append(nombre);
    const ubi = document.createElement('p');
    ubi.textContent = `Planta: ${aula.planta}`;
    divinfo.append(ubi);
    const cap = document.createElement('p');
    cap.textContent = `Capacidad: ${aula.capacidad}`;
    divinfo.append(cap);
    const equip = document.createElement('p');
    const equipamiento = aula.equipamiento;
    equip.textContent = `Equipamiento: ${equipamiento || 'No especificado'}`;
    divinfo.append(equip);
    const estado = document.createElement('p');
    estado.textContent = `Estado: ${aula.estado}`;
    divinfo.append(estado);
    divlista.append(divimagen, divinfo);
    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    aulaContainer.append(elemento);
}
const aulaContainer = document.querySelector('#listaaulas');

if (!aulaContainer) {
    console.error('No se encontró el contenedor #listaaulas.');
} else {
    const aulas = JSON.parse(aulaContainer.dataset.aulas || '[]');
    aulas.forEach(mostrarAulaEnLista);
}

function mostrarAulaEnLista(aula) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    elemento.dataset.searchName = String(aula.nombre || '');
    const divlista = document.createElement('div');
    const divimagen = document.createElement('div');
    const divinfo = document.createElement('div');
    const divbotones = document.createElement('div');

    divimagen.classList.add('imagen');
    divinfo.classList.add('info');
    divbotones.classList.add('botonesadmin');

    divlista.classList.add('lista', 'lista-con-imagen');

    const imagen = document.createElement('img');
    const rutaFoto = aula.foto || 'img/icons/bank.svg';
    imagen.src = rutaFoto.startsWith('/') ? rutaFoto : `/${rutaFoto}`;
    imagen.alt = `Imagen del aula ${aula.nombre}`;
    divimagen.append(imagen);

    const id = document.createElement('h3');
    id.textContent = `Id: ${aula.id_aula}`;
    divinfo.append(id);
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

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.addEventListener('click', () => {
        window.location.href = `/aulas/editar?id=${aula.id_aula}`;
    });
    divbotones.append(botonEditar);

    if (aula.estado === 'activa') {
        const botonEliminar = document.createElement('button');
        botonEliminar.type = 'button';
        botonEliminar.textContent = 'Dar de Baja';
        divbotones.append(botonEliminar);
        botonEliminar.addEventListener('click', () => {
            window.darDeBajaEntidad(`/aulas/aulas/${aula.id_aula}`, 'el aula');
        });
    }

    divlista.append(divimagen, divinfo, divbotones);
    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    aulaContainer.append(elemento);
}
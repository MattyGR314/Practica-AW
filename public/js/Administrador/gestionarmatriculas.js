const matriculaContainer = document.querySelector('#listamatriculas');

if (!matriculaContainer) {
    console.error('No se encontró el contenedor #listamatriculas.');
} else {
    const matriculas = JSON.parse(matriculaContainer.dataset.matriculas || '[]');
    matriculas.forEach(mostrarMatriculaEnLista);
}

function mostrarMatriculaEnLista(matricula) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    elemento.dataset.searchName = String(matricula.nombre || '');
    const divlista = document.createElement('div');
    const divinfo = document.createElement('div');
    const divbotones = document.createElement('div');

    divbotones.classList.add('botonesadmin');
    divinfo.classList.add('info');
    divlista.classList.add('lista');
    divlista.classList.add('lista-matricula');

    const id = document.createElement('h3');
    id.textContent = `Id: ${matricula.id}`;
    divinfo.append(id);
    const nombre = document.createElement('h3');
    nombre.textContent = matricula.nombre;
    divinfo.append(nombre);
    const curso = document.createElement('p');
    curso.textContent = `Curso: ${matricula.curso}`;
    divinfo.append(curso);
    const fechaMatricula = document.createElement('p');
    fechaMatricula.textContent = `Fecha de matrícula: ${matricula.fechaMatricula}`;
    divinfo.append(fechaMatricula);
    const estado = document.createElement('p');
    estado.textContent = `Estado: ${matricula.estado}`;
    divinfo.append(estado);

    divlista.append(divinfo);

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.addEventListener('click', () => {
        window.location.href = `/matriculas/editar?id=${matricula.id}`;
    });

    if (matricula.estado === 'activa') {
        const botonBaja = document.createElement('button');
        botonBaja.type = 'button';
        botonBaja.textContent = 'Cancelar';
        botonBaja.addEventListener('click', () => {
            window.darDeBajaEntidad(`/matriculas/matriculas/${matricula.id}`, 'la matrícula');
        });
        divbotones.append(botonBaja);
    }
    divbotones.append(botonEditar);

    divlista.append(divbotones);

    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    matriculaContainer.append(elemento);
}
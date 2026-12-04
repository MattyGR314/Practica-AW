const cursoContainer = document.querySelector('#lista-cursos');

if (!cursoContainer) {
    console.error('No se encontró el contenedor #lista-cursos.');
} else {
    const cursos = JSON.parse(cursoContainer.dataset.cursos || '[]');
    cursos.forEach(mostrarCursoEnLista);
}

function mostrarCursoEnLista(curso) {
    const elemento = document.createElement('li');
    const botonDetalles = document.createElement('button');
    const botonMatricula = document.createElement('button');
    const img = document.createElement('img');
    img.src = "../img/icons/caret-right-square.svg";
    img.alt = `Imagen del curso ${curso.nombre}`;

    botonDetalles.type = 'button';
    botonDetalles.textContent = curso.nombre;
    botonDetalles.addEventListener('click', () => {
        window.location.href = `/cursos/curso1?idCurso=${curso.id}`;
    });

    botonMatricula.type = 'button';
    botonMatricula.textContent = 'Matricularse';
    botonMatricula.classList.add('botondorado');
    botonMatricula.addEventListener('click', () => {
        window.location.href = '/matriculas/crear';
    });

    elemento.append(img, botonDetalles, botonMatricula);
    cursoContainer.append(elemento);
}
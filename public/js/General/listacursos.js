const cursoContainer = document.querySelector('#lista-cursos');

if (!cursoContainer) {
    console.error('No se encontró el contenedor #lista-cursos.');
} else {
    window.cargarListaJson(
        cursoContainer,
        '/api/cursos/lista',
        mostrarCursoEnLista,
        'No hay cursos disponibles.'
    );
}

function mostrarCursoEnLista(curso) {
    const elemento = document.createElement('li');
    const botonDetalles = document.createElement('button');
    const botonMatricula = document.createElement('button');
    const img = document.createElement('img');
    img.src = "../img/icons/caret-right-square.svg";
    img.alt = `Imagen del curso ${curso.nombre}`;

    const plazasOcupadas = document.createElement('p');
    plazasOcupadas.textContent = `Plazas ocupadas: ${curso.plazasOcupadas} de ${curso.maxPlazas}`;

    botonDetalles.type = 'button';
    botonDetalles.textContent = curso.nombre;
    botonDetalles.addEventListener('click', () => {
        window.location.href = `/cursos/curso1?idCurso=${curso.id}`;
    });

    botonMatricula.type = 'button';
    botonMatricula.textContent = 'Matricularse';
    botonMatricula.classList.add('botondorado');
    
    botonMatricula.addEventListener('click', () => {
            window.matricularUsuario(curso.id);
    });

    elemento.append(img, botonDetalles, plazasOcupadas, botonMatricula);
    cursoContainer.append(elemento);
}

window.matricularUsuario = async (idCurso) => {
    try {
        const respuesta = await fetch('/api/matriculas/crear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_curso: idCurso })
        });
        const resultado = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(resultado.error || 'No se pudo completar la matrícula.');
        }

        window.mostrarPopup(resultado.mensaje);
    } catch (error) {
        console.error('Error al matricularse:', error);
        window.mostrarPopup(error.message || 'No se pudo completar la matrícula.');
    }
};
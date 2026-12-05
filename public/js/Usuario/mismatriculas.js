const matriculasContainer = document.querySelector('#lista-matriculas');

if (!matriculasContainer) {
    console.error('No se encontró el contenedor #lista-matriculas.');
} else {
    const matriculas = JSON.parse(matriculasContainer.dataset.matriculas || '[]');

    if (matriculas.length === 0) {
        const mensaje = document.createElement('li');
        mensaje.textContent = 'No tienes matrículas activas.';
        matriculasContainer.append(mensaje);
    } else {
        matriculas.forEach(mostrarMatricula);
    }
}

function mostrarMatricula(matricula) {
    const elemento = document.createElement('li');
    const tarjeta = document.createElement('div');
    tarjeta.classList.add('lista');

    const curso = document.createElement('h2');
    curso.textContent = matricula.nombre_curso;

    const fecha = document.createElement('p');
    fecha.textContent = `Fecha de matrícula: ${matricula.fecha_matricula}`;

    const estado = document.createElement('p');
    estado.textContent = `Estado: ${matricula.estado}`;

    const botonCancelar = document.createElement('button');
    botonCancelar.type = 'button';
    botonCancelar.className = 'botondorado';
    botonCancelar.addEventListener('click', async () => {
        botonCancelar.disabled = true;
        try {
            const response = await fetch(
                `/matriculas/mis/${encodeURIComponent(matricula.id_matricula)}/cancelar`,
                { method: 'POST' }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'No se pudo cancelar la matrícula.');
            }
            window.mostrarPopup(data.mensaje);
        } catch (error) {
            window.mostrarPopup(error.message);
        } finally {
            botonCancelar.disabled = false;
        }
    });

    const iconoCancelar = document.createElement('img');
    iconoCancelar.src = '../img/icons/dash-circle.svg';
    iconoCancelar.alt = '';
    iconoCancelar.setAttribute('aria-hidden', 'true');
    botonCancelar.append(iconoCancelar, document.createTextNode(' Desmatricularse'));

    tarjeta.append(curso, fecha, estado, botonCancelar);
    elemento.append(tarjeta);
    matriculasContainer.append(elemento);
}

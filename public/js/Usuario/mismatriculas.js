const matriculasContainer = document.querySelector('#lista-matriculas');

if (!matriculasContainer) {
    console.error('No se encontró el contenedor #lista-matriculas.');
} else {
    cargarMatriculas();
}

async function cargarMatriculas() {
    try {
        const respuesta = await fetch('/api/matriculas/mis', {
            headers: { Accept: 'application/json' }
        });
        const matriculas = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(matriculas.error || 'No se pudieron cargar tus matrículas.');
        }
        if (!Array.isArray(matriculas)) {
            throw new Error('La respuesta de matrículas no tiene un formato válido.');
        }
        matriculasContainer.replaceChildren();
        if (matriculas.length === 0) {
            const mensaje = document.createElement('li');
            mensaje.textContent = 'No tienes matrículas activas.';
            matriculasContainer.append(mensaje);
        } else {
            matriculas.forEach(mostrarMatricula);
        }
    } catch (error) {
        console.error('Error cargando matrículas:', error);
        const mensaje = document.createElement('li');
        mensaje.textContent = error.message || 'No se pudieron cargar tus matrículas.';
        mensaje.setAttribute('role', 'alert');
        matriculasContainer.append(mensaje);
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
                `/api/matriculas/mis/${encodeURIComponent(matricula.id_matricula)}`,
                { method: 'DELETE' }
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'No se pudo cancelar la matrícula.');
            }
            window.mostrarPopup(data.mensaje);
            await cargarMatriculas();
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

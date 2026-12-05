document.querySelectorAll('form[data-api-options]').forEach((form) => {
    const boton = form.querySelector('[type="submit"]');
    if (boton) {
        boton.disabled = true;
    }

    cargarOpcionesFormulario(form)
        .then(() => {
            if (boton) {
                boton.disabled = false;
            }
        })
        .catch((error) => {
            console.error('Error cargando opciones del formulario:', error);
            mostrarErrorCarga(form, error);
        });
});

async function cargarOpcionesFormulario(form) {
    const tipo = form.dataset.apiOptions;
    const configuraciones = {
        curso: {
            url: '/api/cursos/opciones',
            aplicar: (datos) => {
                rellenarSelect(
                    form.querySelector('#id_docente'),
                    datos.docentes,
                    (docente) => docente.id,
                    (docente) => docente.nombre
                );
                rellenarSelect(
                    form.querySelector('#id_aula'),
                    datos.aulas,
                    (aula) => aula.id_aula,
                    (aula) => `${aula.nombre} (capacidad: ${aula.capacidad})`
                );
            }
        },
        'matricula-admin': {
            url: '/api/matriculas/opciones',
            aplicar: (datos) => {
                rellenarSelect(
                    form.querySelector('#id_usuario'),
                    datos.alumnos,
                    (alumno) => alumno.id,
                    (alumno) => `${alumno.nombre} - ${alumno.correo}`
                );
                rellenarSelect(
                    form.querySelector('#id_curso'),
                    datos.cursos,
                    (curso) => curso.id,
                    (curso) => `${curso.nombre} - plazas: ${curso.maxPlazas}`
                );
            }
        },
        'matricula-usuario': {
            url: '/api/cursos/lista',
            aplicar: (cursos) => rellenarSelect(
                form.querySelector('#id_curso'),
                cursos,
                (curso) => curso.id,
                (curso) => curso.nombre
            )
        }
    };
    const configuracion = configuraciones[tipo];
    if (!configuracion) {
        throw new Error('Tipo de formulario desconocido.');
    }

    const respuesta = await fetch(configuracion.url, {
        headers: { Accept: 'application/json' }
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudieron cargar las opciones.');
    }
    configuracion.aplicar(datos);
}

function rellenarSelect(select, opciones, obtenerValor, obtenerTexto) {
    if (!select) {
        throw new Error('Falta un selector requerido en el formulario.');
    }
    opciones.forEach((opcion) => {
        const elemento = document.createElement('option');
        elemento.value = obtenerValor(opcion);
        elemento.textContent = obtenerTexto(opcion);
        select.append(elemento);
    });
}

function mostrarErrorCarga(form, error) {
    let aviso = form.querySelector('[data-load-error]');
    if (!aviso) {
        aviso = document.createElement('p');
        aviso.dataset.loadError = '';
        aviso.setAttribute('role', 'alert');
        const titulo = form.querySelector('h1');
        if (titulo) {
            titulo.insertAdjacentElement('afterend', aviso);
        } else {
            form.prepend(aviso);
        }
    }
    aviso.textContent = error.message || 'No se pudieron cargar las opciones.';
}

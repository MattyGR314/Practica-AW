document.querySelectorAll('form[data-api-load]').forEach((form) => {
    const boton = form.querySelector('[type="submit"]');
    if (boton) {
        boton.disabled = true;
    }

    cargarDatosEdicion(form)
        .then(() => {
            if (boton) {
                boton.disabled = false;
            }
        })
        .catch((error) => {
            console.error('Error cargando el registro para editar:', error);
            mostrarErrorCarga(form, error);
        });
});

async function cargarDatosEdicion(form) {
    const tipo = form.dataset.apiLoad;
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id || !/^\d+$/.test(id) || Number(id) <= 0) {
        throw new Error('Indica un ID válido para editar.');
    }

    const configuraciones = {
        aula: { url: `/api/aulas/${encodeURIComponent(id)}`, action: `/api/aulas/${encodeURIComponent(id)}` },
        docente: { url: `/api/docentes/admin/${encodeURIComponent(id)}`, action: `/api/docentes/${encodeURIComponent(id)}` },
        curso: { url: `/api/cursos/editar/${encodeURIComponent(id)}`, action: `/api/cursos/${encodeURIComponent(id)}` },
        matricula: { url: `/api/matriculas/admin/${encodeURIComponent(id)}`, action: `/api/matriculas/${encodeURIComponent(id)}` },
        usuario: { url: `/api/usuarios/admin/${encodeURIComponent(id)}`, action: `/api/usuarios/${encodeURIComponent(id)}` }
    };
    const configuracion = configuraciones[tipo];
    if (!configuracion) {
        throw new Error('Tipo de edición desconocido.');
    }

    const respuesta = await fetch(configuracion.url, {
        headers: { Accept: 'application/json' }
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudieron cargar los datos.');
    }
    form.action = configuracion.action;

    if (tipo === 'aula') {
        asignarValor(form, 'nombre', datos.nombre);
        asignarValor(form, 'edificio', datos.edificio);
        asignarValor(form, 'planta', datos.planta);
        asignarValor(form, 'capacidad', datos.capacidad);
        asignarValor(form, 'equipamiento', datos.equipamiento);
        asignarValor(form, 'estado', datos.estado);
    } else if (tipo === 'docente') {
        asignarValor(form, 'nombre', datos.nombre);
        asignarValor(form, 'email', datos.email);
        asignarValor(form, 'especialidad', datos.especialidad);
        asignarValor(form, 'telefono', datos.telefono);
        asignarValor(form, 'activo', datos.activo);
        mostrarImagenActual(form, datos.foto, 'foto-actual-container', 'foto-actual');
    } else if (tipo === 'curso') {
        asignarValor(form, 'nombre', datos.curso.nombre);
        asignarValor(form, 'descripcion', datos.curso.descripcion);
        asignarValor(form, 'fecha_inicio', datos.curso.fecha_inicio);
        asignarValor(form, 'fecha_fin', datos.curso.fecha_fin);
        asignarValor(form, 'horario', datos.curso.horario);
        asignarValor(form, 'plazas', datos.curso.plazas);
        asignarValor(form, 'estado', datos.curso.estado);
        rellenarSelect(
            form.querySelector('#id_docente'),
            datos.docentes,
            'id',
            (docente) => `${docente.nombre}${docente.estado === 'Inactivo' ? ' (inactivo)' : ''}`,
            datos.curso.id_docente
        );
        rellenarSelect(
            form.querySelector('#id_aula'),
            datos.aulas,
            'id_aula',
            (aula) => `${aula.nombre}${aula.estado === 'inactiva' ? ' (inactiva)' : ''}`,
            datos.curso.id_aula
        );
        mostrarImagenActual(form, datos.curso.imagen, 'imagen-actual-container', 'imagen-actual');
    } else if (tipo === 'matricula') {
        asignarValor(form, 'fecha_matricula', datos.matricula.fecha_matricula);
        asignarValor(form, 'estado', datos.matricula.estado);
        rellenarSelect(
            form.querySelector('#id_usuario'),
            datos.alumnos,
            'id',
            (alumno) => `${alumno.nombre} - ${alumno.correo}`,
            datos.matricula.id_usuario
        );
        rellenarSelect(
            form.querySelector('#id_curso'),
            datos.cursos,
            'id',
            (curso) => `${curso.nombre}${curso.estado === 'inactivo' ? ' (inactivo)' : ''}`,
            datos.matricula.id_curso
        );
    } else {
        asignarValor(form, 'nombre', datos.usuario.nombre);
        asignarValor(form, 'email', datos.usuario.email);
        asignarValor(form, 'activo', datos.usuario.activo);
        rellenarSelect(form.querySelector('#rol'), datos.roles, (rol) => rol, (rol) => rol, datos.usuario.rol);
        mostrarImagenActual(form, datos.usuario.foto, 'foto-actual-container', 'foto-actual');
    }
}

function asignarValor(form, nombre, valor) {
    const control = form.elements.namedItem(nombre);
    if (control) {
        control.value = valor == null ? '' : valor;
    }
}

function rellenarSelect(select, opciones, obtenerValor, obtenerTexto, seleccionado) {
    if (!select) {
        throw new Error('Falta un selector requerido en el formulario.');
    }
    opciones.forEach((opcion) => {
        const elemento = document.createElement('option');
        elemento.value = typeof obtenerValor === 'function' ? obtenerValor(opcion) : opcion[obtenerValor];
        elemento.textContent = typeof obtenerTexto === 'function' ? obtenerTexto(opcion) : opcion[obtenerTexto];
        elemento.selected = String(elemento.value) === String(seleccionado);
        select.append(elemento);
    });
}

function mostrarImagenActual(form, ruta, contenedorId, imagenId) {
    const contenedor = form.querySelector(`#${contenedorId}`);
    const imagen = form.querySelector(`#${imagenId}`);
    if (!ruta || !contenedor || !imagen) {
        return;
    }
    imagen.src = ruta.startsWith('/') ? ruta : `/${ruta}`;
    contenedor.hidden = false;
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
    aviso.textContent = error.message || 'No se pudieron cargar los datos.';
}

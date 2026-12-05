async function cargarPerfil() {
    try {
        const respuesta = await fetch('/api/usuarios/perfil', {
            headers: { Accept: 'application/json' }
        });
        const usuario = await respuesta.json();
        if (!respuesta.ok) {
            if (respuesta.status === 401) {
                window.location.assign('/usuarios/inicio-sesion');
                return;
            }
            throw new Error(usuario.error || 'No se pudo cargar el perfil.');
        }

        const valores = {
            'perfil-id': usuario.id_usuario,
            'perfil-nombre': usuario.nombre,
            'perfil-email': usuario.email,
            'perfil-rol': usuario.rol,
            'perfil-estado': Number(usuario.activo) === 1 ? 'Activo' : 'Inactivo',
            'perfil-fecha': usuario.fecha_registro
        };
        Object.entries(valores).forEach(([id, valor]) => {
            const elemento = document.getElementById(id);
            if (elemento) {
                elemento.textContent = valor == null ? '' : valor;
            }
        });
    } catch (error) {
        console.error('Error cargando el perfil:', error);
        const mensaje = document.createElement('li');
        mensaje.setAttribute('role', 'alert');
        mensaje.textContent = error.message || 'No se pudo cargar el perfil.';
        document.querySelector('.cursoinfo')?.append(mensaje);
    }
}

cargarPerfil();

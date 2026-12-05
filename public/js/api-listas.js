window.cargarListaJson = async (contenedor, url, renderizar, mensajeVacio) => {
    try {
        const respuesta = await fetch(url, {
            headers: { Accept: 'application/json' }
        });
        const datos = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(datos.error || 'No se pudo cargar la lista.');
        }
        if (!Array.isArray(datos)) {
            throw new Error('La respuesta del servidor no tiene un formato válido.');
        }

        if (datos.length === 0 && mensajeVacio) {
            const mensaje = document.createElement('li');
            mensaje.textContent = mensajeVacio;
            mensaje.setAttribute('role', 'status');
            contenedor.append(mensaje);
        } else {
            datos.forEach(renderizar);
        }
        contenedor.dataset.listLoaded = 'true';
        window.dispatchEvent(new CustomEvent('lista:actualizada', {
            detail: contenedor.id
        }));
    } catch (error) {
        console.error(`Error cargando ${url}:`, error);
        const mensaje = document.createElement('li');
        mensaje.textContent = error.message || 'No se pudo cargar la lista.';
        mensaje.setAttribute('role', 'alert');
        contenedor.append(mensaje);
    }
};

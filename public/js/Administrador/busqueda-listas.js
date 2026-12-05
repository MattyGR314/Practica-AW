document.querySelectorAll('[data-search-input]').forEach((lista) => {
    const campoBusqueda = document.querySelector(lista.dataset.searchInput);
    const botonBuscar = document.querySelector('.barrabusqueda .boton-buscar');

    if (!campoBusqueda || !botonBuscar) {
        console.error('No se encontró la barra de búsqueda de la lista.');
        return;
    }

    const mensajeVacio = document.createElement('li');
    mensajeVacio.textContent = lista.dataset.searchEmpty || 'No se encontraron resultados.';
    mensajeVacio.setAttribute('role', 'status');

    const mostrarFiltrados = () => {
        if (lista.dataset.listLoaded !== 'true') {
            return;
        }
        const termino = campoBusqueda.value.trim().toLowerCase();
        const elementos = Array.from(lista.children).filter((elemento) =>
            elemento !== mensajeVacio && elemento.dataset.searchName !== undefined
        );
        const filtrados = elementos.filter((elemento) =>
            elemento.dataset.searchName.toLowerCase().includes(termino)
        );

        lista.replaceChildren(...filtrados);
        if (filtrados.length === 0) {
            lista.append(mensajeVacio);
        }
    };

    window.addEventListener('lista:actualizada', (event) => {
        if (event.detail === lista.id) {
            mostrarFiltrados();
        }
    });
    if (lista.dataset.listLoaded === 'true') {
        mostrarFiltrados();
    }
    campoBusqueda.addEventListener('input', mostrarFiltrados);
    botonBuscar.addEventListener('click', mostrarFiltrados);
});

document.querySelectorAll('[data-search-input]').forEach((lista) => {
    const campoBusqueda = document.querySelector(lista.dataset.searchInput);
    const botonBuscar = document.querySelector('.barrabusqueda .boton-buscar');

    if (!campoBusqueda || !botonBuscar) {
        console.error('No se encontró la barra de búsqueda de la lista.');
        return;
    }

    const elementos = Array.from(lista.children);
    const mensajeVacio = document.createElement('li');
    mensajeVacio.textContent = lista.dataset.searchEmpty || 'No se encontraron resultados.';
    mensajeVacio.setAttribute('role', 'status');
    lista.append(mensajeVacio);

    const mostrarFiltrados = () => {
        const termino = campoBusqueda.value.trim().toLowerCase();

        const filtrados = elementos.filter((elemento) => {
            const coincide = elemento.dataset.searchName.toLowerCase().includes(termino);
            return coincide;
        });

        lista.replaceChildren(...filtrados);
        if (filtrados.length === 0) {
            lista.append(mensajeVacio);
        }
    };

    mostrarFiltrados();
    campoBusqueda.addEventListener('input', mostrarFiltrados);
    botonBuscar.addEventListener('click', mostrarFiltrados);
});

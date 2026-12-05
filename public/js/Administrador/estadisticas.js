async function cargarEstadisticas() {
    try {
        const respuesta = await fetch('/api/estadisticas', {
            headers: { Accept: 'application/json' }
        });
        const datos = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(datos.error || 'No se pudieron cargar las estadísticas.');
        }

        Object.entries({
            aulas: 'estadistica-aulas',
            cursos: 'estadistica-cursos',
            usuarios: 'estadistica-usuarios',
            docentes: 'estadistica-docentes',
            matriculas: 'estadistica-matriculas'
        }).forEach(([clave, id]) => {
            const elemento = document.getElementById(id);
            if (elemento) {
                elemento.textContent = datos[clave];
            }
        });
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
        document.querySelectorAll('[id^="estadistica-"]').forEach((elemento) => {
            elemento.textContent = error.message || 'No disponible';
        });
    }
}

cargarEstadisticas();

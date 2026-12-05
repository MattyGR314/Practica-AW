window.darDeBajaEntidad = async (url, entidad, metodo = 'DELETE') => {
    try {
        const respuesta = await fetch(url, { method: metodo });
        const resultado = await respuesta.json();
        if (!respuesta.ok) {
            throw new Error(resultado.error || `No se pudo dar de baja ${entidad}.`);
        }

        window.mostrarPopup(resultado.mensaje);
    } catch (error) {
        console.error(`Error al dar de baja ${entidad}:`, error);
        window.mostrarPopup(error.message || `No se pudo dar de baja ${entidad}.`);
    }
};


const form = document.getElementById('form-editar-aula');
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const hayArchivo = Array.from(form.querySelectorAll('input[type="file"]'))
        .some((input) => input.files && input.files.length > 0);
    const opciones = { method: 'PATCH' };

    if (hayArchivo) {
        opciones.body = formData;
    } else {
        const datos = {};
        formData.forEach((valor, campo) => {
            datos[campo] = valor;
        });
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(form.action, opciones);

    // Comprobar la respuesta y mostrar el resultado
    if (respuesta.ok) {
        const resultado = await respuesta.json();
        alert(`Aula editada correctamente. ID: ${resultado.id}`);
        window.location.href = form.dataset.redirectUrl;
    } else {
        const error = await respuesta.json();
        alert(`Error al editar el aula: ${error.error}`);
    }
});

const form = document.getElementById('form-editar-aula');
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const respuesta = await fetch(form.action, {
        method: 'PATCH',
        body: new FormData(form)
    });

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
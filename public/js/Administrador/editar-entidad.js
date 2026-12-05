document.querySelectorAll('form[data-api-edit]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = form.querySelector('[type="submit"]');
        let feedback = form.querySelector('[data-edit-feedback]');
        if (!feedback) {
            feedback = document.createElement('p');
            feedback.dataset.editFeedback = '';
            feedback.setAttribute('role', 'alert');
            feedback.setAttribute('aria-live', 'polite');
            const heading = form.querySelector('h1');
            if (heading) {
                heading.insertAdjacentElement('afterend', feedback);
            } else {
                form.prepend(feedback);
            }
        }

        if (submitButton) {
            submitButton.disabled = true;
        }
        feedback.textContent = '';

        try {
            const formData = new FormData(form);
            const opciones = { method: form.dataset.apiMethod || 'PATCH' };

            if (form.querySelector('input[type="file"]')) {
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
            const resultado = await respuesta.json();
            if (!respuesta.ok) {
                throw new Error(resultado.error || 'No se pudieron guardar los cambios.');
            }

            window.alert(`${resultado.mensaje}\nID: ${resultado.id}`);
            window.location.assign(form.dataset.redirectUrl);
        } catch (error) {
            feedback.textContent = error.message || 'No se pudieron guardar los cambios.';
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
});

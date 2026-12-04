document.querySelectorAll('form[data-api-form]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = form.querySelector('[type="submit"]');
        let feedback = form.querySelector('[data-api-feedback]');
        if (!feedback) {
            feedback = document.createElement('p');
            feedback.dataset.apiFeedback = '';
            feedback.setAttribute('role', 'alert');
            feedback.setAttribute('aria-live', 'polite');
            const heading = form.querySelector('h1');
            if (heading) {
                heading.insertAdjacentElement('afterend', feedback);
            } else {
                form.prepend(feedback);
            }
        }

        const datos = {};
        new FormData(form).forEach((valor, campo) => {
            datos[campo] = valor;
        });

        ['capacidad', 'id_docente', 'id_aula', 'id_usuario', 'id_curso', 'plazas']
            .forEach((campo) => {
                if (datos[campo] !== undefined) {
                    datos[campo] = Number(datos[campo]);
                }
            });

        if (submitButton) {
            submitButton.disabled = true;
        }
        feedback.textContent = '';

        try {
            const respuesta = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.error || 'No se pudo completar el alta.');
            }

            window.location.assign(form.dataset.redirectUrl);
        } catch (error) {
            feedback.textContent = error.message || 'No se pudo completar el alta.';
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
});

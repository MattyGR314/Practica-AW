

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

        if (submitButton) {
            submitButton.disabled = true;
        }
        feedback.textContent = '';

        try {
            const formData = new FormData(form);
            const opciones = {
                method: 'POST',
                body: formData
            };

            const hayArchivo = Array.from(form.querySelectorAll('input[type="file"]'))
                .some((input) => input.files && input.files.length > 0);

            if (!hayArchivo) {
                const datos = {};
                formData.forEach((valor, campo) => {
                    datos[campo] = valor;
                });

                ['capacidad', 'id_docente', 'id_aula', 'id_usuario', 'id_curso', 'plazas']
                    .forEach((campo) => {
                        if (datos[campo] !== undefined) {
                            datos[campo] = Number(datos[campo]);
                        }
                    });

                opciones.headers = { 'Content-Type': 'application/json' };
                opciones.body = JSON.stringify(datos);
            }

            const respuesta = await fetch(form.action, opciones);
            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.error || 'No se pudo completar el alta.');
            }

            const confirmacion = resultado.id
                ? `${resultado.mensaje}\nCreado con ID: ${resultado.id}`
                : resultado.mensaje;
            // await window.mostrarPopup(confirmacion);

            if (form.dataset.successAction !== 'stay') {
                await window.mostrarPopup(confirmacion,() => 
                    window.location.assign(form.dataset.redirectUrl));
            }
            else{
                window.mostrarPopup(confirmacion);
            }
        } catch (error) {
            const mensaje = error.message || 'No se pudo completar el alta.';

            if (typeof window.mostrarPopup === 'function') {
                window.mostrarPopup(mensaje, () => {});
            } else {
                feedback.textContent = mensaje;
            }
            
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
});

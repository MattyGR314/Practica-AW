const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const confirmPasswordInput = document.querySelector('#confirm_password');
const form = document.querySelector('#formregistro');

if (!form) {
    console.error('No se encontró el formulario #formregistro');
} else {
    form.addEventListener('submit', async (event) => {
        const nameInput = form.querySelector('[name="name"]');
        const lastNameInput = form.querySelector('[name="last_name"]');

        if (!emailInput || !passwordInput || !confirmPasswordInput || !nameInput || !lastNameInput) {
            event.preventDefault();
            console.error('No se encontraron los campos de entrada requeridos.');
            return;
        }

        if (passwordInput.value !== confirmPasswordInput.value) {
            event.preventDefault();
            window.mostrarPopup('Las contraseñas no coinciden. Por favor, inténtelo de nuevo.');
            return;
        }

        event.preventDefault();
        const submitButton = form.querySelector('[type="submit"]');
        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: `${nameInput.value.trim()} ${lastNameInput.value.trim()}`.trim(),
                    email: emailInput.value.trim(),
                    password: passwordInput.value,
                    confirmar_password: confirmPasswordInput.value
                })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'No se pudo completar el registro.');
            }

            window.mostrarPopup('Registro realizado correctamente.', () => {
                window.location.href = '/usuarios/inicio-sesion';
            });
        } catch (error) {
            window.mostrarPopup(error.message || 'No se pudo completar el registro.');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
}


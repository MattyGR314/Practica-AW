const submitButton = document.querySelector('#submit');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const form = document.querySelector('#forminiciosesion');

if (!form) {
    console.error('No se encontró el formulario #forminiciosesion');
} else{
    form.addEventListener('submit', (event) => {
        

        if(!emailInput || !passwordInput) {
            event.preventDefault(); // Evita que el formulario se envíe automáticamente
            console.error('No se encontraron los campos de entrada requeridos.');
            return;
        } else if (emailInput.value.includes('@') === false) {
            event.preventDefault(); // Evita que el formulario se envíe automáticamente
            window.mostrarPopup('El correo o la contraseña son incorrectos.');
            return;
        }

        event.preventDefault();
        fetch('/usuarios/inicio-sesion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: emailInput.value,
                password: passwordInput.value
            })
        })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.error || 'Correo o contraseña incorrectos.');
                }
                window.mostrarPopup('Ingreso exitoso.', () => {
                    window.location.href = data.usuario.rol === 'admin'
                        ? '/administracion'
                        : '/usuarios/perfil';
                });
            })
            .catch((error) => {
                window.mostrarPopup(error.message);
            });
    });
}


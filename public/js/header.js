const headerContainer = document.querySelector('#header');

if (!headerContainer) {
    console.error('No se encontró el contenedor #header.');
} else {
    fetch('../header.html')
        .then(response => {
            if (!response.ok) {
                throw new Error(`No se pudo cargar header.html: ${response.status}`);
            }
            return response.text();
        })
        .then(html => {
            headerContainer.innerHTML = html;

            const botonCerrarSesion = headerContainer.querySelector('#cerrar-sesion');
            const activarCerrarSesion = () => {
                botonCerrarSesion.addEventListener('click', async () => {
                    try {
                        const response = await fetch('/usuarios/cerrar-sesion', {
                            method: 'POST'
                        });
                        const data = await response.json();
                        if (!response.ok) {
                            throw new Error(data.error || 'No se pudo cerrar la sesión.');
                        }
                        window.mostrarPopup('Has cerrado sesión correctamente.', () => {
                            window.location.href = '/index';
                        });
                    } catch (error) {
                        window.mostrarPopup(error.message);
                    }
                });
            };

            if (botonCerrarSesion && typeof window.mostrarPopup === 'function') {
                activarCerrarSesion();
            } else if (botonCerrarSesion) {
                const popupScript = document.createElement('script');
                popupScript.src = '/js/popup.js';
                popupScript.onload = activarCerrarSesion;
                popupScript.onerror = () => {
                    console.error('No se pudo cargar js/popup.js.');
                };
                document.body.appendChild(popupScript);
            }

            if (typeof window.aplicarPreferencias === 'function') {
                window.aplicarPreferencias();
            } else {
                const preferenciasScript = document.createElement('script');
                preferenciasScript.src = '../js/General/preferencias.js';
                preferenciasScript.onload = () => window.aplicarPreferencias();
                preferenciasScript.onerror = () => {
                    console.error('No se pudo cargar js/General/preferencias.js.');
                };
                document.body.appendChild(preferenciasScript);
            }

            const menuScript = document.createElement('script');
            menuScript.src = '../js/menu.js';
            menuScript.onerror = () => {
                console.error('No se pudo cargar js/menu.js.');
            };
            document.body.appendChild(menuScript);
        })
        .catch(error => {
            console.error('Error al cargar el encabezado:', error);
        });
}

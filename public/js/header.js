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

            const activarCerrarSesion = (botonCerrarSesion) => {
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

            const mostrarAccesoSesion = async () => {
                try {
                    const response = await fetch('/usuarios/estado-sesion', {
                        cache: 'no-store'
                    });
                    const data = await response.json();
                    if (!response.ok) {
                        throw new Error(data.error || 'No se pudo comprobar la sesión.');
                    }
                    const rol = typeof data.rol === 'string' ? data.rol.trim().toLowerCase() : '';
                    const enlaceAdministracion = headerContainer.querySelector('#acceso-administracion');
                    if (enlaceAdministracion) {
                        enlaceAdministracion.closest('li').hidden =
                            !data.autenticado || !['admin', 'administrador'].includes(rol);
                    }

                    if (!data.autenticado) {
                        return;
                    }

                    const enlaceMatriculas = headerContainer.querySelector('#acceso-mis-matriculas');
                    if (['admin', 'administrador'].includes(rol) && enlaceMatriculas) {
                        enlaceMatriculas.closest('li').hidden = true;
                    }

                    const enlaceSesion = headerContainer.querySelector('#acceso-sesion');
                    if (!enlaceSesion) {
                        return;
                    }

                    const botonCerrarSesion = document.createElement('button');
                    botonCerrarSesion.id = 'cerrar-sesion';
                    botonCerrarSesion.type = 'button';
                    botonCerrarSesion.className = 'menu-action';
                    botonCerrarSesion.setAttribute('aria-label', 'Cerrar sesión');
                    botonCerrarSesion.title = 'Cerrar sesión';
                    const iconoCerrarSesion = document.createElement('img');
                    iconoCerrarSesion.src = '/img/icons/box-arrow-left.svg';
                    iconoCerrarSesion.alt = '';
                    iconoCerrarSesion.setAttribute('aria-hidden', 'true');
                    iconoCerrarSesion.className = 'menu-action-icon';
                    botonCerrarSesion.appendChild(iconoCerrarSesion);
                    enlaceSesion.replaceWith(botonCerrarSesion);

                    if (typeof window.mostrarPopup === 'function') {
                        activarCerrarSesion(botonCerrarSesion);
                    } else {
                        const popupScript = document.createElement('script');
                        popupScript.src = '/js/popup.js';
                        popupScript.onload = () => activarCerrarSesion(botonCerrarSesion);
                        popupScript.onerror = () => {
                            console.error('No se pudo cargar js/popup.js.');
                        };
                        document.body.appendChild(popupScript);
                    }
                } catch (error) {
                    console.error('Error al comprobar la sesión:', error);
                }
            };

            mostrarAccesoSesion();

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

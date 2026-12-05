window.mostrarPopup = (mensaje, alAceptar) => {
    let popup;
    let textoPopup;

    popup = document.createElement('dialog');
    popup.className = 'app-popup';
    popup.setAttribute('aria-labelledby', 'app-popup-title');
    popup.setAttribute('aria-describedby', 'app-popup-message');

    const contenido = document.createElement('div');
    contenido.className = 'app-popup__content';

    const titulo = document.createElement('h2');
    titulo.id = 'app-popup-title';
    titulo.textContent = 'Aviso';

    textoPopup = document.createElement('p');
    textoPopup.id = 'app-popup-message';

    const botonCerrar = document.createElement('button');
    botonCerrar.type = 'button';
    botonCerrar.className = 'app-popup__button';
    botonCerrar.textContent = 'Aceptar';
    botonCerrar.addEventListener('click', () => {
        popup.close();
        popup.remove();
        if (typeof alAceptar === 'function') {
            alAceptar();
        } else {
            window.location.reload();
        }
    });
    contenido.append(titulo, textoPopup, botonCerrar);
    popup.append(contenido);
    document.body.append(popup);

    textoPopup.textContent = String(mensaje);
    popup.showModal();
};

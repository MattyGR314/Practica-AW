const form = document.querySelector('#formaccesibilidad');
const esconderLogo = document.querySelector('#esconderlogo');
const btnRestablecer = document.querySelector('#restablecer');
const modoClaro = document.querySelector('#modooscuro');
const modoOscuro = document.querySelector('#modoclaro');
const tamanioFuente = document.querySelector('#tamaniofuente');
const contrasteAlto = document.querySelector('#contrastealto');

if (!form || !esconderLogo) {
    console.error('No se encontró el formulario o la opción para esconder el logo.');
} else {
    esconderLogo.checked = window.preferencias.esconderlogo;
    modoClaro.checked = !window.preferencias.modooscuro;
    modoOscuro.checked = window.preferencias.modooscuro;
    tamanioFuente.value = window.preferencias.tamaniofuente;
    contrasteAlto.checked = window.preferencias.contrastealto;

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        window.preferencias = {
            ...window.preferencias,
            esconderlogo: esconderLogo.checked,
            modooscuro: modoOscuro.checked,
            tamaniofuente: tamanioFuente.value,
            contrastealto: contrasteAlto.checked
        };
        window.aplicarPreferencias();

        try {
            localStorage.setItem('preferencias', JSON.stringify(window.preferencias));
        } catch (error) {
            console.error('No se pudieron guardar las preferencias:', error);
        }
    });

    if (btnRestablecer) {
        btnRestablecer.addEventListener('click', () => {
            window.restablecerPreferencias();
            esconderLogo.checked = window.preferencias.esconderlogo;
            modoClaro.checked = true;
            modoOscuro.checked = false;
            tamanioFuente.value = window.preferencias.tamaniofuente;
            contrasteAlto.checked = window.preferencias.contrastealto;
        });
    }
}

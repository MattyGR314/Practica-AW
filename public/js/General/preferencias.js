(function () {
    const clavePreferencias = 'preferencias';
    const porDefecto = {
        esconderlogo: false,
        modooscuro: false,
        tamaniofuente: 'mediano',
        contrastealto: false
    };

    let preferencias = { ...porDefecto };

    try {
        const guardadas = localStorage.getItem(clavePreferencias);
        if (guardadas) {
            const parsed = JSON.parse(guardadas);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error('El formato de preferencias guardadas no es válido.');
            }
            preferencias = { ...porDefecto, ...parsed };
        }
    } catch (error) {
        console.error('No se pudieron cargar las preferencias guardadas:', error);
    }

    window.preferencias = preferencias;
    window.aplicarPreferencias = function () {
        const logo = document.querySelector('#header img');
        if (logo) {
            logo.style.display = window.preferencias.esconderlogo ? 'none' : '';
        }

        if (window.preferencias.modooscuro) {
            document.body.classList.add('modo-oscuro');
        } else {
            document.body.classList.remove('modo-oscuro');
        }

        const tamaniosFuente = {
            pequeno: '12px',
            mediano: '16px',
            grande: '20px'
        };
        let tamanioFuente = tamaniosFuente[window.preferencias.tamaniofuente];
        if (!tamanioFuente) {
            console.error('El tamaño de fuente guardado no es válido.');
            tamanioFuente = tamaniosFuente.mediano;
        }
        document.documentElement.style.fontSize = tamanioFuente;
        document.body.style.fontSize = tamanioFuente;

        if (window.preferencias.contrastealto) {
            document.body.classList.add('contraste-alto');
        } else {
            document.body.classList.remove('contraste-alto');
        }
    };

    window.restablecerPreferencias = function () {
        window.preferencias = { ...porDefecto };
        window.aplicarPreferencias();

        try {
            localStorage.setItem(clavePreferencias, JSON.stringify(window.preferencias));
        } catch (error) {
            console.error('No se pudieron guardar las preferencias restablecidas:', error);
        }
    };
})();

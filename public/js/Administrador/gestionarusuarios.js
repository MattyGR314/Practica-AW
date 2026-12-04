const usuarioContainer = document.querySelector('#listausuarios');

if (!usuarioContainer) {
    console.error('No se encontró el contenedor #listausuarios.');
} else {
    const usuarios = JSON.parse(usuarioContainer.dataset.usuarios || '[]');
    usuarios.forEach(mostrarUsuarioEnLista);
}

function mostrarUsuarioEnLista(usuario) {
    const elemento = document.createElement('li');  //Crea los elementos de html desde document
    const divlista = document.createElement('div');
    const divimagen = document.createElement('div');
    const divinfo = document.createElement('div');
    const divbotones = document.createElement('div');

    divimagen.classList.add('imagen');
    divinfo.classList.add('info');

    divlista.classList.add('lista');
    divlista.classList.add('lista-usuario');
    divlista.classList.add('lista-con-imagen');

    divbotones.classList.add('botonesadmin');

    const imagen = document.createElement('img');
    if(!usuario.img || usuario.img.trim() === '') {
        usuario.img = 'img/icons/person-vcard.svg';
    }
    imagen.src = ('/' + usuario.img );
    imagen.alt = `Foto de ${usuario.nombre}`;
    divimagen.append(imagen);

    const nombre = document.createElement('h3');
    nombre.textContent = usuario.nombre;
    divinfo.append(nombre);
    const correo = document.createElement('p');
    correo.textContent = `Correo: ${usuario.correo}`;
    divinfo.append(correo);
    const tlf = document.createElement('p');
    tlf.textContent = `Rol: ${usuario.rol}`;
    divinfo.append(tlf);
    const estado = document.createElement('p');
    estado.textContent = `Estado: ${usuario.estado}`;
    divinfo.append(estado);
    const fechaAlta = document.createElement('p');
    fechaAlta.textContent = `Fecha de alta: ${usuario.fechaAlta}`;
    divinfo.append(fechaAlta);
    const id = document.createElement('p');
    id.textContent = `Id: ${usuario.id}`;
    divinfo.append(id);

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.textContent = 'Editar';
    botonEditar.addEventListener('click', () => {
        window.location.href = `/usuarios/editar-perfil?id=${usuario.id}`;
    });
    divbotones.append(botonEditar);

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.addEventListener('click', () => {
        window.location.href = `/usuarios/eliminar?id=${usuario.id}`;
    });
    divbotones.append(botonEliminar);

    divlista.append(divimagen, divinfo, divbotones);
    elemento.append(divlista);
    //Añado cada cosa de html creada al elemento li y luego ese elemento lo añado al container

    usuarioContainer.append(elemento);

}
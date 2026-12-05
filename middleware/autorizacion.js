function esAdministrador(req) {
    const rol = req.session && req.session.usuario && req.session.usuario.rol;
    return typeof rol === 'string' &&
        ['admin', 'administrador'].includes(rol.trim().toLowerCase());
}

function requerirAdministradorPagina(req, res, next) {
    if (esAdministrador(req)) {
        return next();
    }
    return res.redirect(req.session && req.session.usuario ? '/index' : '/usuarios/inicio-sesion');
}

function requerirAdministradorApi(req, res, next) {
    if (esAdministrador(req)) {
        return next();
    }
    return res.status(req.session && req.session.usuario ? 403 : 401).json({
        error: 'Se requiere una sesión de administrador.'
    });
}

module.exports = {
    esAdministrador,
    requerirAdministradorPagina,
    requerirAdministradorApi
};

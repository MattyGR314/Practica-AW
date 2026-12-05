async function responderAlta(res, crear, mensajeCreacion = 'Registro creado correctamente.') {
    try {
        const resultado = await crear();
        const reactivada = Boolean(resultado && resultado.reactivada);
        return res.status(reactivada ? 200 : 201).json({
            id: resultado && resultado.insertId !== undefined ? String(resultado.insertId) : null,
            mensaje: reactivada ? 'Matrícula reactivada correctamente.' : mensajeCreacion
        });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando alta API:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
}

async function responderEdicion(res, id, editar, mensaje) {
    try {
        await editar();
        return res.status(200).json({ id: String(id), mensaje });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando edición API:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
}

async function responderBaja(res, bajar, mensaje) {
    try {
        const resultado = await bajar();
        if (!resultado || resultado.affectedRows === 0) {
            return res.status(404).json({ error: 'No se encontró un registro activo con ese ID.' });
        }
        return res.json({ mensaje });
    } catch (error) {
        const statusCode = Number.isInteger(error.statusCode) &&
            error.statusCode >= 400 && error.statusCode < 600
            ? error.statusCode
            : 500;

        if (statusCode === 500) {
            console.error('Error procesando baja API:', error);
        }

        return res.status(statusCode).json({
            error: statusCode === 500 ? 'Error interno del servidor.' : error.message
        });
    }
}

module.exports = {
    responderAlta,
    responderEdicion,
    responderBaja
};